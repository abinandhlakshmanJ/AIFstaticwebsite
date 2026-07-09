"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/client";
import { requireStaff } from "@/lib/rbac";
import { audit } from "@/lib/audit";

export async function addRecommendation(formData: FormData) {
  const session = await requireStaff();
  const investorId = formData.get("investorId") as string;
  const companyId = formData.get("companyId") as string;
  const splitPercent = formData.get("splitPercent") as string;
  const tenureMonths = formData.get("tenureMonths") as string;
  const expectedReturnPct = formData.get("expectedReturnPct") as string;
  const rationale = formData.get("rationale") as string;

  await prisma.recommendation.create({
    data: {
      investorId,
      companyId: companyId || null,
      splitPercent: splitPercent ? parseFloat(splitPercent) : null,
      tenureMonths: tenureMonths ? parseInt(tenureMonths) : null,
      expectedReturnPct: expectedReturnPct ? parseFloat(expectedReturnPct) : null,
      rationale: rationale || null,
    },
  });

  await audit({ actorId: session.userId, action: "admin.portfolio.add_recommendation", entity: `Investor:${investorId}` });
  redirect(`/admin/investors/${investorId}`);
}

export async function deleteRecommendation(formData: FormData) {
  const session = await requireStaff();
  const recId = formData.get("recId") as string;
  const investorId = formData.get("investorId") as string;

  await prisma.recommendation.delete({ where: { id: recId } });
  await audit({ actorId: session.userId, action: "admin.portfolio.remove_recommendation", entity: `Investor:${investorId}` });
  redirect(`/admin/investors/${investorId}`);
}

export async function updateInvestorProfile(formData: FormData) {
  const session = await requireStaff();
  const investorId = formData.get("investorId") as string;

  await prisma.investor.update({
    where: { id: investorId },
    data: {
      investorCategory: (formData.get("investorCategory") as string) || null,
      itrIncomeBand: (formData.get("itrIncomeBand") as string) || null,
      riskProfile: (formData.get("riskProfile") as string) || null,
    },
  });

  await audit({ actorId: session.userId, action: "admin.investor.update_profile", entity: `Investor:${investorId}` });
  redirect(`/admin/investors/${investorId}?updated=1`);
}

export async function updateUnitHolding(formData: FormData) {
  const session = await requireStaff();
  const investorId = formData.get("investorId") as string;
  const units = parseFloat(formData.get("units") as string);
  const navAtAllotment = parseFloat(formData.get("navAtAllotment") as string);

  await prisma.unitHolding.upsert({
    where: { investorId },
    update: { units, navAtAllotment, allottedAt: new Date() },
    create: { investorId, units, navAtAllotment, allottedAt: new Date() },
  });

  await audit({ actorId: session.userId, action: "admin.portfolio.update_units", entity: `Investor:${investorId}`, after: { units, navAtAllotment } });
  redirect(`/admin/investors/${investorId}?updated=1`);
}
