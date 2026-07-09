"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/client";
import { requireStaff } from "@/lib/rbac";
import { audit } from "@/lib/audit";

export async function updateTicketStatus(formData: FormData): Promise<void> {
  const session = await requireStaff();
  const ticketId = formData.get("ticketId") as string;
  const status = formData.get("status") as string;

  await prisma.resolutionTicket.update({
    where: { id: ticketId },
    data: {
      status: status as "OPEN" | "IN_PROGRESS" | "AWAITING_INVESTOR" | "RESOLVED" | "CLOSED",
      updatedAt: new Date(),
    },
  });

  await audit({
    actorId: session.userId,
    action: `ticket.status.${status.toLowerCase()}`,
    entity: `ResolutionTicket:${ticketId}`,
  });

  redirect(`/admin/tickets/${ticketId}?msg=status_updated`);
}

export async function replyToTicket(formData: FormData): Promise<void> {
  const session = await requireStaff();
  const ticketId = formData.get("ticketId") as string;
  const body = formData.get("body") as string;

  if (!body || !ticketId) return;

  await prisma.ticketMessage.create({
    data: {
      ticketId,
      authorId: session.userId,
      authorRole: session.role,
      body,
    },
  });

  // Move to IN_PROGRESS if still OPEN
  await prisma.resolutionTicket.update({
    where: { id: ticketId },
    data: { status: "IN_PROGRESS", updatedAt: new Date() },
  });

  redirect(`/admin/tickets/${ticketId}`);
}

export async function assignTicket(formData: FormData): Promise<void> {
  const session = await requireStaff();
  const ticketId = formData.get("ticketId") as string;
  const ownerId = formData.get("ownerId") as string;

  await prisma.resolutionTicket.update({
    where: { id: ticketId },
    data: { ownerId, status: "IN_PROGRESS" },
  });

  await audit({
    actorId: session.userId,
    action: "ticket.assigned",
    entity: `ResolutionTicket:${ticketId}`,
    after: { ownerId },
  });

  redirect(`/admin/tickets/${ticketId}?msg=assigned`);
}
