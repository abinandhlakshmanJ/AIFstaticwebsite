"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/client";
import { requireRole } from "@/lib/rbac";
import { audit } from "@/lib/audit";

export async function allocateUnits(formData: FormData): Promise<void> {
  const session = await requireRole(["OPS", "ADMIN"]);
  const investorId = formData.get("investorId") as string;
  const units = Number(formData.get("units"));

  if (!investorId || !units || units <= 0) redirect("/admin/allocation?error=invalid");

  const navSnapshot = await prisma.navSnapshot.findFirst({
    where: { approved: true },
    orderBy: { asOfDate: "desc" },
  });
  if (!navSnapshot) redirect("/admin/allocation?error=no_nav");

  const existing = await prisma.unitHolding.findFirst({ where: { investorId } });
  if (existing) {
    await prisma.unitHolding.update({
      where: { id: existing.id },
      data: {
        units: Number(existing.units) + units,
        allottedAt: existing.allottedAt ?? new Date(),
      },
    });
  } else {
    await prisma.unitHolding.create({
      data: {
        investorId,
        units,
        navAtAllotment: navSnapshot.navPerUnit,
        allottedAt: new Date(),
      },
    });
  }

  await audit({
    actorId: session.userId,
    action: "units.allotted",
    entity: `Investor:${investorId}`,
    after: { units, navPerUnit: navSnapshot.navPerUnit.toString(), quarter: navSnapshot.quarter },
  });

  redirect("/admin/allocation?allotted=1");
}
