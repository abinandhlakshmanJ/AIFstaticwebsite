"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/client";
import { requireRole } from "@/lib/rbac";
import { audit } from "@/lib/audit";
import { fundAumPaise, navPerUnitPaise, quarterLabel } from "@/lib/core/valuation";

export async function enterValuation(formData: FormData): Promise<void> {
  const session = await requireRole(["OPS", "FINANCE", "ADMIN"]);
  const companyId = formData.get("companyId") as string;
  const valueCrore = Number(formData.get("valueCrore"));
  const asOfDate = new Date(formData.get("asOfDate") as string);
  const source = formData.get("source") as string;

  if (!companyId || !valueCrore || !asOfDate) redirect("/admin/valuation?error=invalid");

  const quarter = quarterLabel(asOfDate);
  const valuePaise = BigInt(Math.round(valueCrore * 1_00_00_00_000)); // crores to paise

  const existing = await prisma.instrumentValuation.findFirst({
    where: { companyId, quarter },
  });

  if (existing) {
    await prisma.instrumentValuation.update({
      where: { id: existing.id },
      data: { valuePaise, source, enteredById: session.userId, approved: false, approvedById: null },
    });
  } else {
    await prisma.instrumentValuation.create({
      data: {
        companyId,
        asOfDate,
        quarter,
        valuePaise,
        source: source || "management_estimate",
        enteredById: session.userId,
        approved: false,
      },
    });
  }

  await audit({
    actorId: session.userId,
    action: "valuation.entered",
    entity: `Company:${companyId}`,
    after: { quarter, valuePaise: valuePaise.toString() },
  });

  redirect("/admin/valuation?entered=1");
}

export async function approveValuation(formData: FormData): Promise<void> {
  const session = await requireRole(["ADMIN"]);
  const valuationId = formData.get("valuationId") as string;

  const valuation = await prisma.instrumentValuation.findUnique({ where: { id: valuationId } });
  if (!valuation) return;

  await prisma.instrumentValuation.update({
    where: { id: valuationId },
    data: { approved: true, approvedById: session.userId },
  });

  // After approval, recompute and upsert NAV snapshot for this quarter
  await recomputeNav(valuation.quarter, session.userId);

  await audit({
    actorId: session.userId,
    action: "valuation.approved",
    entity: `InstrumentValuation:${valuationId}`,
    after: { quarter: valuation.quarter },
  });

  redirect("/admin/valuation?approved=1");
}

async function recomputeNav(quarter: string, approverId: string) {
  const valuations = await prisma.instrumentValuation.findMany({
    where: { quarter },
  });

  const aumValues = valuations.map(v => ({
    companyId: v.companyId,
    valuePaise: v.valuePaise,
    approved: v.approved,
  }));

  const aum = fundAumPaise(aumValues);
  // Total units outstanding
  const holdingsAggregate = await prisma.unitHolding.aggregate({ _sum: { units: true } });
  const totalUnits = Number(holdingsAggregate._sum.units ?? 0);
  const newNav = navPerUnitPaise(aum, totalUnits || 1);

  // Quarter's as-of date: last day of the quarter
  const [year, q] = quarter.split("-Q");
  const month = Number(q) * 3;
  const asOfDate = new Date(Number(year), month, 0); // last day of quarter month

  await prisma.navSnapshot.upsert({
    where: { quarter },
    update: { navPerUnit: newNav, approved: false, approvedById: approverId },
    create: {
      quarter,
      asOfDate,
      navPerUnit: newNav,
      source: "valuation_recompute",
      approved: false,
      approvedById: approverId,
    },
  });
}

export async function approveNavSnapshot(formData: FormData): Promise<void> {
  const session = await requireRole(["ADMIN"]);
  const navId = formData.get("navId") as string;

  await prisma.navSnapshot.update({
    where: { id: navId },
    data: { approved: true, approvedById: session.userId },
  });

  await audit({
    actorId: session.userId,
    action: "nav.approved",
    entity: `NavSnapshot:${navId}`,
  });

  redirect("/admin/valuation?nav_approved=1");
}
