"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/client";
import { issueOtp, verifyOtp } from "@/lib/auth/otp";
import { createSession, getSession } from "@/lib/auth/session";
import { recordConsent } from "@/lib/consent";
import { audit } from "@/lib/audit";
import { getKycProvider } from "@/lib/integrations/kyc";
import { evaluateKyc } from "@/lib/core/kyc/decision-engine";
import { meetsMinimumCommitment } from "@/lib/money";

// ─── Step 1: Details ────────────────────────────────────────────────────────

export async function requestOnboardingOtp(
  email: string,
): Promise<{ ok: boolean; devCode?: string; error?: string }> {
  if (!email || !email.includes("@")) return { ok: false, error: "Enter a valid email." };

  // Create user if they don't exist yet
  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    user = await prisma.user.create({
      data: { email, role: "INVESTOR", emailVerified: false },
    });
  } else if (user.role !== "INVESTOR") {
    return { ok: false, error: "This email is registered as a staff account. Please login at /login." };
  }

  const result = await issueOtp({ userId: user.id, channel: "email", target: email, purpose: "verify_email" });
  return { ok: true, devCode: result.devCode };
}

export async function verifyOnboardingOtp(formData: FormData): Promise<void> {
  const email = formData.get("email") as string;
  const code = formData.get("code") as string;
  const fullName = formData.get("fullName") as string;
  const phone = formData.get("phone") as string;

  if (!email || !code || !fullName || !phone) redirect("/onboarding/apply/details?error=missing");

  const result = await verifyOtp({ target: email, purpose: "verify_email", code });
  if (!result.ok) redirect(`/onboarding/apply/details?error=${encodeURIComponent(result.reason ?? "Invalid code")}`);

  // Get or create user + investor
  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) redirect("/onboarding/apply/details?error=account_missing");

  // Mark email verified
  await prisma.user.update({ where: { id: user.id }, data: { emailVerified: true, phone } });

  // Get or create investor
  let investor = await prisma.investor.findFirst({ where: { userId: user.id } });
  if (!investor) {
    investor = await prisma.investor.create({
      data: {
        userId: user.id,
        fullName,
        phone,
        email,
        status: "DRAFT",
      },
    });
  } else {
    investor = await prisma.investor.update({
      where: { id: investor.id },
      data: { fullName, phone },
    });
  }

  // Ensure onboarding progress
  await prisma.onboardingProgress.upsert({
    where: { investorId: investor.id },
    update: {},
    create: { investorId: investor.id, currentStep: "documents" },
  });
  // Advance step
  await prisma.onboardingProgress.update({
    where: { investorId: investor.id },
    data: { currentStep: "documents" },
  });

  await createSession({ userId: user.id, role: "INVESTOR", email: user.email });
  await audit({ actorId: user.id, action: "onboarding.details_complete", entity: `Investor:${investor.id}` });

  redirect("/onboarding/apply/documents");
}

// ─── Step 2: Documents ───────────────────────────────────────────────────────

export async function submitDocuments(formData: FormData): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/onboarding/apply/details");

  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user) redirect("/onboarding/apply/details");

  const investor = await prisma.investor.findFirst({ where: { userId: user.id } });
  if (!investor) redirect("/onboarding/apply/details");

  const pan = formData.get("pan") as string;

  await prisma.investor.update({
    where: { id: investor.id },
    data: { pan: pan?.toUpperCase() || investor.pan },
  });

  // Record PAN and ITR uploads (Aadhaar handled separately via DigiLocker step)
  for (const type of ["PAN", "ITR"] as const) {
    const existing = await prisma.document.findFirst({ where: { investorId: investor.id, type } });
    if (!existing) {
      await prisma.document.create({
        data: {
          investorId: investor.id,
          type,
          storageKey: `mock/${investor.id}/${type.toLowerCase()}.pdf`,
          contentType: "application/pdf",
          verified: false,
        },
      });
    }
  }

  await prisma.onboardingProgress.update({
    where: { investorId: investor.id },
    data: { currentStep: "aadhaar" },
  });
  await audit({ actorId: user.id, action: "onboarding.documents_submitted", entity: `Investor:${investor.id}` });

  redirect("/onboarding/apply/aadhaar");
}

// ─── Step 3: Aadhaar (DigiLocker) ────────────────────────────────────────────

export async function submitAadhaar(formData: FormData): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/onboarding/apply/details");

  const investor = await prisma.investor.findFirst({ where: { userId: session.userId } });
  if (!investor) redirect("/onboarding/apply/details");

  const aadhaarLast4 = formData.get("aadhaarLast4") as string;

  await prisma.investor.update({
    where: { id: investor.id },
    data: {
      aadhaarLast4: aadhaarLast4 || investor.aadhaarLast4,
      aadhaarVerified: false,
      status: "KYC_SUBMITTED",
    },
  });

  // Record Aadhaar XML document (simulates DigiLocker fetch)
  const existing = await prisma.document.findFirst({ where: { investorId: investor.id, type: "AADHAAR_XML" } });
  if (!existing) {
    await prisma.document.create({
      data: {
        investorId: investor.id,
        type: "AADHAAR_XML",
        storageKey: `mock/${investor.id}/aadhaar.xml`,
        contentType: "application/xml",
        verified: false,
      },
    });
  }

  await prisma.onboardingProgress.update({
    where: { investorId: investor.id },
    data: { currentStep: "selfie" },
  });
  await audit({ actorId: session.userId, action: "onboarding.aadhaar_submitted", entity: `Investor:${investor.id}` });

  redirect("/onboarding/apply/selfie");
}

// ─── Step 3: Selfie ──────────────────────────────────────────────────────────

export async function submitSelfie(_?: FormData): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/onboarding/apply/details");

  const investor = await prisma.investor.findFirst({ where: { userId: session.userId } });
  if (!investor) redirect("/onboarding/apply/details");

  const existing = await prisma.document.findFirst({ where: { investorId: investor.id, type: "SELFIE" } });
  if (!existing) {
    await prisma.document.create({
      data: {
        investorId: investor.id,
        type: "SELFIE",
        storageKey: `mock/${investor.id}/selfie.jpg`,
        contentType: "image/jpeg",
        verified: false,
      },
    });
  }

  await prisma.onboardingProgress.update({
    where: { investorId: investor.id },
    data: { currentStep: "review" },
  });
  await audit({ actorId: session.userId, action: "onboarding.selfie_submitted", entity: `Investor:${investor.id}` });

  redirect("/onboarding/apply/review");
}

// ─── Step 4: Review & consent ────────────────────────────────────────────────

export async function submitConsent(formData: FormData): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/onboarding/apply/details");

  const investor = await prisma.investor.findFirst({ where: { userId: session.userId } });
  if (!investor) redirect("/onboarding/apply/details");

  const agreed = formData.get("consent_kyc") && formData.get("consent_data") && formData.get("consent_esign");
  if (!agreed) redirect("/onboarding/apply/review?error=consent_required");

  for (const purpose of ["kyc_processing", "data_storage", "esign"]) {
    await recordConsent({ investorId: investor.id, purpose, granted: true });
  }

  await prisma.onboardingProgress.update({
    where: { investorId: investor.id },
    data: { currentStep: "kyc" },
  });
  await audit({ actorId: session.userId, action: "onboarding.consent_recorded", entity: `Investor:${investor.id}` });

  redirect("/onboarding/apply/kyc");
}

// ─── Step 5: KYC (simulated) ─────────────────────────────────────────────────

export async function simulateKyc(outcome: "pass" | "mismatch"): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/onboarding/apply/details");

  const investor = await prisma.investor.findFirst({ where: { userId: session.userId } });
  if (!investor) redirect("/onboarding/apply/details");

  const kycProvider = getKycProvider();
  // Tweak name for mock provider to control outcome
  const nameForCheck = outcome === "mismatch" ? `${investor.fullName} flag` : investor.fullName;
  const docs = await prisma.document.findMany({ where: { investorId: investor.id } });
  const checks = await kycProvider.runChecks({
    investorId: investor.id,
    fullName: nameForCheck,
    pan: investor.pan ?? undefined,
    documents: docs.map(d => ({ type: d.type, storageKey: d.storageKey })),
  });
  const evaluation = evaluateKyc(checks);

  // Upsert KYC case
  const existingCase = await prisma.kycCase.findFirst({ where: { investorId: investor.id } });
  let kycCase;
  if (existingCase) {
    kycCase = await prisma.kycCase.update({
      where: { id: existingCase.id },
      data: {
        status: evaluation.decision === "AUTO_PASSED" ? "AUTO_PASSED" : "AGENT_REVIEW",
        checks: checks as object,
        decisionNotes: evaluation.reasons.join("; ") || null,
      },
    });
  } else {
    kycCase = await prisma.kycCase.create({
      data: {
        investorId: investor.id,
        status: evaluation.decision === "AUTO_PASSED" ? "AUTO_PASSED" : "AGENT_REVIEW",
        checks: checks as object,
        decisionNotes: evaluation.reasons.join("; ") || null,
      },
    });
  }

  if (evaluation.decision === "AUTO_PASSED") {
    await prisma.investor.update({
      where: { id: investor.id },
      data: { status: "KYC_APPROVED", panVerified: true, aadhaarVerified: true },
    });
    await prisma.onboardingProgress.update({
      where: { investorId: investor.id },
      data: { currentStep: "payment" },
    });
    await audit({ actorId: session.userId, action: "kyc.auto_passed", entity: `Investor:${investor.id}` });
    redirect("/onboarding/apply/payment");
  } else {
    await prisma.investor.update({
      where: { id: investor.id },
      data: { status: "KYC_IN_REVIEW" },
    });
    await prisma.onboardingProgress.update({
      where: { investorId: investor.id },
      data: { currentStep: "kyc" },
    });
    await audit({ actorId: session.userId, action: "kyc.flagged", entity: `Investor:${investor.id}`, after: { caseId: kycCase.id, reasons: evaluation.reasons } });
    redirect("/onboarding/apply/kyc?result=flagged");
  }
}

// ─── Step 6: Commitment & bank ───────────────────────────────────────────────

export async function submitCommitment(formData: FormData): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/onboarding/apply/details");

  const investor = await prisma.investor.findFirst({ where: { userId: session.userId } });
  if (!investor) redirect("/onboarding/apply/details");

  const amountRupees = Number(formData.get("amountRupees"));
  const accountNumber = formData.get("accountNumber") as string;
  const ifsc = formData.get("ifsc") as string;
  const beneficiaryName = formData.get("beneficiaryName") as string;

  if (!amountRupees || amountRupees < 1) redirect("/onboarding/apply/commitment?error=invalid_amount");

  const amountPaise = BigInt(Math.round(amountRupees * 100));
  if (!meetsMinimumCommitment(amountPaise)) {
    redirect("/onboarding/apply/commitment?error=below_minimum");
  }

  // Upsert commitment
  await prisma.commitment.upsert({
    where: { investorId: investor.id },
    update: { amountPaise, signed: false },
    create: { investorId: investor.id, amountPaise },
  });

  // Upsert bank account (penny-drop simulated as verified)
  await prisma.bankAccount.upsert({
    where: { investorId: investor.id },
    update: { accountNumber, ifsc, beneficiaryName, pennyDropStatus: "verified" },
    create: { investorId: investor.id, accountNumber, ifsc, beneficiaryName, pennyDropStatus: "verified" },
  });

  await prisma.investor.update({
    where: { id: investor.id },
    data: { status: "ONBOARDING_PAYMENT" },
  });
  await prisma.onboardingProgress.update({
    where: { investorId: investor.id },
    data: { currentStep: "payment" },
  });
  await audit({ actorId: session.userId, action: "onboarding.commitment_recorded", entity: `Investor:${investor.id}`, after: { amountPaise: amountPaise.toString() } });

  redirect("/onboarding/apply/payment");
}

// ─── Step 7: Payment (simulated) ─────────────────────────────────────────────

export async function simulatePayment(outcome: "success" | "fail" | "cheque"): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/onboarding/apply/details");

  const investor = await prisma.investor.findFirst({ where: { userId: session.userId } });
  if (!investor) redirect("/onboarding/apply/details");

  // Remove any previous pending payment
  await prisma.payment.deleteMany({
    where: { investorId: investor.id, purpose: "onboarding_fee", status: "PENDING" },
  });

  const mode = outcome === "cheque" ? ("CHEQUE" as const) : ("NET_BANKING" as const);
  const status =
    outcome === "success"
      ? ("SUCCESS" as const)
      : outcome === "fail"
      ? ("FAILED" as const)
      : ("CHEQUE_RECEIVED" as const);

  await prisma.payment.create({
    data: {
      investorId: investor.id,
      purpose: "onboarding_fee",
      amountPaise: 2_00_000_00n,
      mode,
      status,
      gatewayRef: outcome === "cheque" ? null : `pay_demo_${Date.now()}`,
      reconciledAt: outcome === "success" ? new Date() : null,
    },
  });

  await audit({
    actorId: session.userId,
    action: `payment.onboarding_fee.${outcome}`,
    entity: `Investor:${investor.id}`,
  });

  if (outcome === "fail") {
    redirect("/onboarding/apply/payment?result=failed");
  } else {
    await prisma.onboardingProgress.update({
      where: { investorId: investor.id },
      data: { currentStep: "payment" },
    });
    redirect("/onboarding/apply/payment");
  }
}

// ─── Step 8: Agreement (simulated) ───────────────────────────────────────────

export async function simulateAgreement(): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/onboarding/apply/details");

  const investor = await prisma.investor.findFirst({ where: { userId: session.userId } });
  if (!investor) redirect("/onboarding/apply/details");

  await prisma.agreement.upsert({
    where: { investorId: investor.id },
    update: {
      signStatus: "signed",
      signedAt: new Date(),
      providerDocId: `leeg_sim_${Date.now()}`,
      signedPdfKey: `agreements/${investor.id}/contribution-agreement.pdf`,
    },
    create: {
      investorId: investor.id,
      provider: "leegality",
      providerDocId: `leeg_sim_${Date.now()}`,
      signStatus: "signed",
      signedPdfKey: `agreements/${investor.id}/contribution-agreement.pdf`,
      sentAt: new Date(),
      signedAt: new Date(),
    },
  });

  // Check if payment also settled — if so, activate
  const payment = await prisma.payment.findFirst({
    where: {
      investorId: investor.id,
      purpose: "onboarding_fee",
      status: { in: ["SUCCESS", "CHEQUE_CLEARED"] },
    },
  });

  if (payment) {
    await prisma.investor.update({
      where: { id: investor.id },
      data: { status: "ACTIVE" },
    });
    await prisma.commitment.update({
      where: { investorId: investor.id },
      data: { signed: true },
    });
  }

  await prisma.onboardingProgress.update({
    where: { investorId: investor.id },
    data: { currentStep: "done" },
  });
  await audit({ actorId: session.userId, action: "agreement.signed", entity: `Investor:${investor.id}` });

  redirect("/onboarding/apply/done");
}
