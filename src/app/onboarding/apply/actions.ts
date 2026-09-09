"use server";

import { mkdir, writeFile } from "fs/promises";
import path from "path";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/client";
import { issueOtp, verifyOtp } from "@/lib/auth/otp";
import { createSession, getSession } from "@/lib/auth/session";
import { recordConsent } from "@/lib/consent";
import { audit } from "@/lib/audit";
import { getKycProvider } from "@/lib/integrations/kyc";
import { evaluateKyc } from "@/lib/core/kyc/decision-engine";
import { getEsignProvider } from "@/lib/integrations/leegality";
import { meetsMinimumCommitment } from "@/lib/money";

function createCleanPdfBuffer(investorName: string, email: string): string {
  const cleanName = (investorName || "Investor").replace(/[^a-zA-Z0-9 ]/g, "");
  const cleanEmail = (email || "investor@example.com").replace(/[^a-zA-Z0-9@._-]/g, "");
  const dateStr = new Date().toLocaleDateString("en-IN");

  const streamText = `BT\n/F1 20 Tf\n50 720 Td\n(AIONION CAPITAL MANAGEMENT) Tj\n0 -35 Td\n/F1 15 Tf\n(CONTRIBUTION AGREEMENT) Tj\n0 -30 Td\n/F1 11 Tf\n(Investor Name: ${cleanName}) Tj\n0 -20 Td\n(Email: ${cleanEmail}) Tj\n0 -20 Td\n(Date: ${dateStr}) Tj\n0 -40 Td\n/F1 10 Tf\n(This document is electronically signed and legally binding under the IT Act 2000.) Tj\nET`;

  const streamLen = Buffer.byteLength(streamText, "ascii");

  const header = "%PDF-1.4\n";
  const obj1 = "1 0 obj\n<</Type/Catalog/Pages 2 0 R>>\nendobj\n";
  const obj2 = "2 0 obj\n<</Type/Pages/Kids[3 0 R]/Count 1>>\nendobj\n";
  const obj3 = "3 0 obj\n<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<</Font<</F1 4 0 R>>>>/Contents 5 0 R>>\nendobj\n";
  const obj4 = "4 0 obj\n<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>\nendobj\n";
  const obj5 = `5 0 obj\n<</Length ${streamLen}>>\nstream\n${streamText}\nendstream\nendobj\n`;

  const o1 = header.length;
  const o2 = o1 + obj1.length;
  const o3 = o2 + obj2.length;
  const o4 = o3 + obj3.length;
  const o5 = o4 + obj4.length;
  const xrefOffset = o5 + obj5.length;

  const p = (n: number) => n.toString().padStart(10, "0");

  const xref = `xref\n0 6\n0000000000 65535 f \n${p(o1)} 00000 n \n${p(o2)} 00000 n \n${p(o3)} 00000 n \n${p(o4)} 00000 n \n${p(o5)} 00000 n \n`;
  const trailer = `trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${xrefOffset}\n%%EOF`;

  const fullPdf = header + obj1 + obj2 + obj3 + obj4 + obj5 + xref + trailer;
  return Buffer.from(fullPdf, "binary").toString("base64");
}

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

  // Check if phone is already in use by another account
  const existingPhoneUser = await prisma.user.findUnique({ where: { phone } });
  if (existingPhoneUser && existingPhoneUser.id !== user.id) {
    const err = encodeURIComponent("This phone number is already registered to another account.");
    redirect("/onboarding/apply/details?error=" + err);
  }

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

  const panFile = formData.get("panFile") as File | null;
  const itrFile = formData.get("itrFile") as File | null;

  if (!panFile || !itrFile || panFile.size === 0 || itrFile.size === 0) {
    const err = encodeURIComponent("Both PAN and ITR files are required.");
    redirect("/onboarding/apply/documents?error=" + err);
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads", investor.id);
  await mkdir(uploadDir, { recursive: true });

  const files = [
    { file: panFile, type: "PAN" },
    { file: itrFile, type: "ITR" },
  ];

  for (const { file, type } of files) {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    const ext = path.extname(file.name) || (file.type === "application/pdf" ? ".pdf" : ".jpg");
    const filename = `${type.toLowerCase()}${ext}`;
    const filePath = path.join(uploadDir, filename);
    const storageKey = `/uploads/${investor.id}/${filename}`;

    await writeFile(filePath, buffer);

    const existing = await prisma.document.findFirst({ where: { investorId: investor.id, type: type as any } });
    if (existing) {
      await prisma.document.update({
        where: { id: existing.id },
        data: {
          storageKey,
          contentType: file.type,
          sizeBytes: file.size,
          verified: false,
        }
      });
    } else {
      await prisma.document.create({
        data: {
          investorId: investor.id,
          type: type as any,
          storageKey,
          contentType: file.type,
          sizeBytes: file.size,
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

export async function submitSelfie(formData: FormData): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/onboarding/apply/details");

  const investor = await prisma.investor.findFirst({ where: { userId: session.userId } });
  if (!investor) redirect("/onboarding/apply/details");

  const existing = await prisma.document.findFirst({ where: { investorId: investor.id, type: "SELFIE" } });

  const selfieFile = formData.get("selfieFile") as File | null;
  
  if (selfieFile && selfieFile.size > 0) {
    const uploadDir = path.join(process.cwd(), "public", "uploads", investor.id);
    await mkdir(uploadDir, { recursive: true });

    const arrayBuffer = await selfieFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    const ext = path.extname(selfieFile.name) || ".jpg";
    const filename = `selfie${ext}`;
    const filePath = path.join(uploadDir, filename);
    const storageKey = `/uploads/${investor.id}/${filename}`;

    await writeFile(filePath, buffer);

    if (existing) {
      await prisma.document.update({
        where: { id: existing.id },
        data: {
          storageKey,
          contentType: selfieFile.type,
          sizeBytes: selfieFile.size,
          verified: false,
        }
      });
    } else {
      await prisma.document.create({
        data: {
          investorId: investor.id,
          type: "SELFIE",
          storageKey,
          contentType: selfieFile.type,
          sizeBytes: selfieFile.size,
          verified: false,
        },
      });
    }
  } else if (!existing) {
    const err = encodeURIComponent("Selfie photo is missing.");
    redirect("/onboarding/apply/selfie?error=" + err);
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

  const amountPaiseNumber = Math.round(amountRupees * 100);
  const amountPaise = BigInt(amountPaiseNumber);
  if (!meetsMinimumCommitment(amountPaise)) {
    redirect("/onboarding/apply/commitment?error=below_minimum");
  }

  // Upsert commitment
  // Pass amountPaiseNumber instead of amountPaise to Prisma.
  // Next.js Server Actions polyfills BigInt into an Object, which crashes Prisma.
  // Since max realistic amount is well within Number.MAX_SAFE_INTEGER (90 trillion INR), number is safe.
  await prisma.commitment.upsert({
    where: { investorId: investor.id },
    update: { amountPaise: amountPaiseNumber, signed: false },
    create: { investorId: investor.id, amountPaise: amountPaiseNumber },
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

// ─── Step 8: Agreement ───────────────────────────────────────────

export async function initiateAgreement(): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/onboarding/apply/details");

  const investor = await prisma.investor.findFirst({ where: { userId: session.userId } });
  if (!investor) redirect("/onboarding/apply/details");

  const isLive = process.env.INTEGRATION_MODE?.trim() === "live";
  
  console.log("DEBUG: INTEGRATION_MODE read as:", process.env.INTEGRATION_MODE);
  console.log("DEBUG: isLive evaluated to:", isLive);

  let providerDocId = `leeg_sim_${Date.now()}`;
  let signStatus = isLive ? "sent" : "signed";
  let signingUrl = "";

  if (isLive) {
    // Generate a very basic dummy PDF base64 for testing since we don't have a template engine connected yet
    // In production, this would render a React-pdf or similar and pass the buffer.
    const dummyPdfBase64 = createCleanPdfBuffer(investor.fullName, investor.email);
    
    const esignProvider = getEsignProvider();
    const res = await esignProvider.sendForSigning({
      investorId: investor.id,
      signerName: investor.fullName,
      signerEmail: investor.email,
      signerPhone: investor.phone,
      documentTitle: "Contribution Agreement",
      pdf: dummyPdfBase64
    });
    
    providerDocId = res.providerDocId;
    signingUrl = res.signingUrl;
  }

  await prisma.agreement.upsert({
    where: { investorId: investor.id },
    update: {
      signStatus,
      signedAt: isLive ? null : new Date(),
      providerDocId,
      signedPdfKey: `agreements/${investor.id}/contribution-agreement.pdf`,
    },
    create: {
      investorId: investor.id,
      provider: "leegality",
      signStatus,
      signedAt: isLive ? null : new Date(),
      providerDocId,
      signedPdfKey: `agreements/${investor.id}/contribution-agreement.pdf`,
    },
  });

  if (!isLive) {
    // Mock simulation behavior: complete onboarding immediately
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
  } else {
    // Live behavior: redirect to signing URL
    redirect(signingUrl);
  }
}

export async function skipAgreement(): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/onboarding/apply/details");

  const investor = await prisma.investor.findFirst({ where: { userId: session.userId } });
  if (!investor) redirect("/onboarding/apply/details");

  await prisma.agreement.upsert({
    where: { investorId: investor.id },
    update: {
      signStatus: "signed",
      signedAt: new Date(),
      providerDocId: `skipped_${Date.now()}`,
      signedPdfKey: `agreements/${investor.id}/skipped.pdf`,
    },
    create: {
      investorId: investor.id,
      provider: "skipped",
      signStatus: "signed",
      signedAt: new Date(),
      providerDocId: `skipped_${Date.now()}`,
      signedPdfKey: `agreements/${investor.id}/skipped.pdf`,
    },
  });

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
  
  redirect("/onboarding/apply/done");
}
