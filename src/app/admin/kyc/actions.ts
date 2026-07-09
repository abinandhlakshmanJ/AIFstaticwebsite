"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/client";
import { requireStaff } from "@/lib/rbac";
import { audit } from "@/lib/audit";

export async function approveKycCase(formData: FormData): Promise<void> {
  const session = await requireStaff();
  const caseId = formData.get("caseId") as string;
  const comment = formData.get("comment") as string;

  const kycCase = await prisma.kycCase.findUnique({
    where: { id: caseId },
    include: { investor: true },
  });
  if (!kycCase) return;

  await prisma.kycCase.update({
    where: { id: caseId },
    data: { status: "APPROVED" },
  });
  await prisma.investor.update({
    where: { id: kycCase.investorId },
    data: { status: "KYC_APPROVED", panVerified: true, aadhaarVerified: true },
  });
  await prisma.onboardingProgress.update({
    where: { investorId: kycCase.investorId },
    data: { currentStep: "payment" },
  });
  await prisma.kycReview.create({
    data: {
      caseId,
      agentId: session.userId,
      action: "approve",
      comment: comment || "Approved by agent.",
    },
  });

  await audit({
    actorId: session.userId,
    action: "kyc.agent_approved",
    entity: `KycCase:${caseId}`,
    after: { investorId: kycCase.investorId },
  });

  redirect("/admin/kyc");
}

export async function rejectKycCase(formData: FormData): Promise<void> {
  const session = await requireStaff();
  const caseId = formData.get("caseId") as string;
  const comment = formData.get("comment") as string;

  const kycCase = await prisma.kycCase.findUnique({ where: { id: caseId } });
  if (!kycCase) return;

  await prisma.kycCase.update({
    where: { id: caseId },
    data: { status: "REJECTED", decisionNotes: comment },
  });
  await prisma.investor.update({
    where: { id: kycCase.investorId },
    data: { status: "REJECTED" },
  });
  await prisma.kycReview.create({
    data: { caseId, agentId: session.userId, action: "reject", comment },
  });

  await audit({
    actorId: session.userId,
    action: "kyc.agent_rejected",
    entity: `KycCase:${caseId}`,
  });

  redirect("/admin/kyc");
}

export async function requestReupload(formData: FormData): Promise<void> {
  const session = await requireStaff();
  const caseId = formData.get("caseId") as string;
  const comment = formData.get("comment") as string;

  await prisma.kycReview.create({
    data: {
      caseId,
      agentId: session.userId,
      action: "request_reupload",
      comment,
    },
  });

  await audit({
    actorId: session.userId,
    action: "kyc.reupload_requested",
    entity: `KycCase:${caseId}`,
  });

  redirect(`/admin/kyc/${caseId}?msg=reupload_requested`);
}

export async function addKycNote(formData: FormData): Promise<void> {
  const session = await requireStaff();
  const caseId = formData.get("caseId") as string;
  const comment = formData.get("comment") as string;

  await prisma.kycReview.create({
    data: {
      caseId,
      agentId: session.userId,
      action: "note",
      comment,
    },
  });

  redirect(`/admin/kyc/${caseId}?msg=note_added`);
}
