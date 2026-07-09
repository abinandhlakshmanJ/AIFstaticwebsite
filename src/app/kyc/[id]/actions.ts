"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/client";
import { requireStaff } from "@/lib/rbac";
import { audit } from "@/lib/audit";

export async function approveCase(formData: FormData): Promise<void> {
  const session = await requireStaff();
  const caseId = formData.get("caseId") as string;
  const comment = formData.get("comment") as string;

  const kycCase = await prisma.kycCase.findUnique({
    where: { id: caseId },
    include: { investor: true },
  });
  if (!kycCase) return;

  await prisma.$transaction([
    prisma.kycCase.update({ where: { id: caseId }, data: { status: "APPROVED" } }),
    prisma.investor.update({
      where: { id: kycCase.investorId },
      data: { status: "KYC_APPROVED", panVerified: true, aadhaarVerified: true },
    }),
    prisma.onboardingProgress.update({
      where: { investorId: kycCase.investorId },
      data: { currentStep: "payment" },
    }),
    prisma.kycReview.create({
      data: { caseId, agentId: session.userId, action: "approve", comment: comment || "Approved." },
    }),
  ]);

  await audit({
    actorId: session.userId,
    action: "kyc.agent_approved",
    entity: `KycCase:${caseId}`,
    after: { investorId: kycCase.investorId },
  });

  redirect("/kyc");
}

export async function rejectCase(formData: FormData): Promise<void> {
  const session = await requireStaff();
  const caseId = formData.get("caseId") as string;
  const comment = formData.get("comment") as string;

  const kycCase = await prisma.kycCase.findUnique({ where: { id: caseId } });
  if (!kycCase) return;

  await prisma.$transaction([
    prisma.kycCase.update({ where: { id: caseId }, data: { status: "REJECTED", decisionNotes: comment } }),
    prisma.investor.update({ where: { id: kycCase.investorId }, data: { status: "REJECTED" } }),
    prisma.kycReview.create({ data: { caseId, agentId: session.userId, action: "reject", comment } }),
  ]);

  await audit({
    actorId: session.userId,
    action: "kyc.agent_rejected",
    entity: `KycCase:${caseId}`,
  });

  redirect("/kyc");
}

export async function requestReupload(formData: FormData): Promise<void> {
  const session = await requireStaff();
  const caseId = formData.get("caseId") as string;
  const comment = formData.get("comment") as string;

  await prisma.kycReview.create({
    data: { caseId, agentId: session.userId, action: "request_reupload", comment },
  });

  await audit({ actorId: session.userId, action: "kyc.reupload_requested", entity: `KycCase:${caseId}` });
  redirect(`/kyc/${caseId}?msg=reupload_requested`);
}

export async function addNote(formData: FormData): Promise<void> {
  const session = await requireStaff();
  const caseId = formData.get("caseId") as string;
  const comment = formData.get("comment") as string;

  await prisma.kycReview.create({
    data: { caseId, agentId: session.userId, action: "note", comment },
  });

  redirect(`/kyc/${caseId}?msg=note_added`);
}

export async function sendMessageToInvestor(formData: FormData): Promise<void> {
  const session = await requireStaff();
  const caseId = formData.get("caseId") as string;
  const message = formData.get("message") as string;

  await prisma.kycReview.create({
    data: { caseId, agentId: session.userId, action: "message_investor", comment: message },
  });

  redirect(`/kyc/${caseId}?msg=message_sent`);
}

export async function assignToMe(formData: FormData): Promise<void> {
  const session = await requireStaff();
  const caseId = formData.get("caseId") as string;

  await prisma.kycCase.update({
    where: { id: caseId },
    data: { assignedAgentId: session.userId },
  });

  redirect(`/kyc/${caseId}`);
}
