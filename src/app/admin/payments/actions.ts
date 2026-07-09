"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/client";
import { requireRole } from "@/lib/rbac";
import { audit } from "@/lib/audit";

export async function confirmCheque(formData: FormData): Promise<void> {
  const session = await requireRole(["FINANCE", "ADMIN"]);
  const paymentId = formData.get("paymentId") as string;
  const notes = formData.get("notes") as string;

  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { investor: { include: { agreement: true } } },
  });
  if (!payment) return;

  await prisma.payment.update({
    where: { id: paymentId },
    data: {
      status: "CHEQUE_CLEARED",
      exceptionReason: notes || "Cheque cleared",
      reconciledAt: new Date(),
    },
  });

  // If agreement already signed, activate investor
  if (payment.investor.agreement?.signStatus === "signed") {
    await prisma.investor.update({
      where: { id: payment.investorId },
      data: { status: "ACTIVE" },
    });
    await prisma.commitment.update({
      where: { investorId: payment.investorId },
      data: { signed: true },
    });
  }

  await audit({
    actorId: session.userId,
    action: "payment.cheque_cleared",
    entity: `Payment:${paymentId}`,
    after: { notes },
  });

  redirect("/admin/payments?confirmed=1");
}
