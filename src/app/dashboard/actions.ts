"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/client";
import { requireInvestor } from "@/lib/rbac";
import { audit } from "@/lib/audit";

export async function raiseTicket(formData: FormData): Promise<void> {
  const session = await requireInvestor();

  const investor = await prisma.investor.findFirst({ where: { userId: session.userId } });
  if (!investor) redirect("/login");

  const type = formData.get("type") as string;
  const subject = formData.get("subject") as string;
  const body = formData.get("body") as string;

  if (!type || !subject || !body) redirect("/dashboard?tab=support&error=missing_fields");

  const slaDays = type === "COMPLAINT" ? 30 : type === "ESCALATION" ? 7 : 14;
  const slaDueAt = new Date(Date.now() + slaDays * 24 * 60 * 60 * 1000);

  const ticket = await prisma.resolutionTicket.create({
    data: {
      investorId: investor.id,
      type: type as "ESCALATION" | "COMPLAINT" | "TERMINATION" | "TRANSFER",
      subject,
      status: "OPEN",
      priority: type === "ESCALATION" ? "high" : "normal",
      slaDueAt,
    },
  });

  await prisma.ticketMessage.create({
    data: {
      ticketId: ticket.id,
      authorId: session.userId,
      authorRole: "INVESTOR",
      body,
    },
  });

  await audit({
    actorId: session.userId,
    action: `ticket.raised.${type.toLowerCase()}`,
    entity: `ResolutionTicket:${ticket.id}`,
  });

  redirect("/dashboard?tab=support&raised=1");
}

export async function addTicketReply(formData: FormData): Promise<void> {
  const session = await requireInvestor();

  const ticketId = formData.get("ticketId") as string;
  const body = formData.get("body") as string;
  if (!ticketId || !body) return;

  await prisma.ticketMessage.create({
    data: {
      ticketId,
      authorId: session.userId,
      authorRole: "INVESTOR",
      body,
    },
  });

  redirect(`/dashboard?tab=support&ticket=${ticketId}`);
}
