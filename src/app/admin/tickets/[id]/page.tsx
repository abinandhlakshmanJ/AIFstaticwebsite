import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/rbac";
import { prisma } from "@/lib/db/client";
import Link from "next/link";
import { Badge } from "@/components/ui/primitives";
import { updateTicketStatus, replyToTicket, assignTicket } from "../actions";

export default async function TicketDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ msg?: string }>;
}) {
  const { id } = await params;
  const { msg } = await searchParams;
  const session = await requireStaff();

  const ticket = await prisma.resolutionTicket.findUnique({
    where: { id },
    include: {
      investor: true,
      owner: true,
      messages: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!ticket) notFound();

  const staffUsers = await prisma.user.findMany({
    where: { role: { in: ["OPS", "ADMIN", "KYC_AGENT", "FINANCE"] } },
  });

  const isOpen = ticket.status !== "RESOLVED" && ticket.status !== "CLOSED";
  const isTermOrTransfer = ticket.type === "TERMINATION" || ticket.type === "TRANSFER";

  const statusTransitions: Record<string, string[]> = {
    OPEN: ["IN_PROGRESS", "AWAITING_INVESTOR", "RESOLVED"],
    IN_PROGRESS: ["AWAITING_INVESTOR", "RESOLVED"],
    AWAITING_INVESTOR: ["IN_PROGRESS", "RESOLVED"],
    RESOLVED: ["CLOSED"],
    CLOSED: [],
  };

  const nextStatuses = statusTransitions[ticket.status] ?? [];

  return (
    <div className="max-w-3xl">
      <div className="mb-4 text-sm text-muted">
        <Link href="/admin/tickets" className="hover:text-ink">← Tickets</Link>
      </div>

      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-2xl font-normal text-ink">{ticket.subject}</h1>
          <p className="text-sm text-muted mt-1">
            {ticket.investor.fullName} · {ticket.type.replace(/_/g, " ")} · {ticket.createdAt.toLocaleDateString("en-IN")}
          </p>
        </div>
        <Badge
          tone={
            ticket.status === "RESOLVED" || ticket.status === "CLOSED" ? "success"
            : ticket.status === "AWAITING_INVESTOR" ? "gold"
            : "warning"
          }
        >
          {ticket.status.replace(/_/g, " ")}
        </Badge>
      </div>

      {msg && (
        <div className="mb-4 rounded-xl border border-success/40 bg-success/5 px-4 py-3 text-sm text-success">
          {msg === "status_updated" && "Status updated."}
          {msg === "assigned" && "Ticket assigned."}
        </div>
      )}

      {/* Stub notice for termination/transfer */}
      {isTermOrTransfer && (
        <div className="mb-6 rounded-xl border border-gold/40 bg-gold/10 px-5 py-4 text-sm text-ink-soft">
          <p className="font-semibold text-ink mb-1">⚙️ Stub: {ticket.type.replace(/_/g, " ")} request</p>
          <p>Termination and transfer business logic (unit unwinding, payout calculations, transfer of units) will be defined in a later workshop. This ticket follows the standard lifecycle above — track progress and communicate via messages.</p>
        </div>
      )}

      {/* Message thread */}
      <div className="rounded-2xl border border-line bg-paper p-5 mb-6">
        <h2 className="text-xs font-semibold text-muted uppercase tracking-wide mb-4">Conversation</h2>
        {ticket.messages.length === 0 ? (
          <p className="text-sm text-muted">No messages yet.</p>
        ) : (
          <div className="space-y-4">
            {ticket.messages.map(msg => {
              const isInvestor = msg.authorRole === "INVESTOR";
              return (
                <div key={msg.id} className={`text-sm ${isInvestor ? "" : "text-right"}`}>
                  <span className="block text-xs text-muted mb-1">
                    {isInvestor ? ticket.investor.fullName : `Aionion (${msg.authorRole})`} ·{" "}
                    {msg.createdAt.toLocaleDateString("en-IN")}
                  </span>
                  <span
                    className={`inline-block rounded-xl px-4 py-3 max-w-lg text-left ${
                      isInvestor ? "bg-paper-2 text-ink" : "bg-ink text-paper"
                    }`}
                  >
                    {msg.body}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Reply form */}
        {isOpen && (
          <form action={replyToTicket} className="mt-4 flex gap-3">
            <input type="hidden" name="ticketId" value={id} />
            <textarea
              name="body"
              required
              rows={2}
              placeholder="Write a response to the investor…"
              className="flex-1 rounded-xl border border-line bg-paper-2 px-4 py-2.5 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none resize-none"
            />
            <button
              type="submit"
              className="shrink-0 self-end rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper hover:bg-ink-soft transition-colors"
            >
              Reply
            </button>
          </form>
        )}
      </div>

      {/* Actions */}
      {isOpen && (
        <div className="grid sm:grid-cols-2 gap-4">
          {/* Status update */}
          <div className="rounded-2xl border border-line bg-paper p-5">
            <h2 className="text-xs font-semibold text-muted uppercase tracking-wide mb-4">Update status</h2>
            <form action={updateTicketStatus} className="flex gap-2">
              <input type="hidden" name="ticketId" value={id} />
              <select
                name="status"
                className="flex-1 rounded-xl border border-line bg-paper-2 px-3 py-2 text-sm text-ink focus:border-gold focus:outline-none"
              >
                {nextStatuses.map(s => (
                  <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
                ))}
              </select>
              <button
                type="submit"
                className="rounded-full border border-line px-4 py-2 text-sm font-medium text-ink hover:border-gold transition-colors"
              >
                Update
              </button>
            </form>
          </div>

          {/* Assign */}
          <div className="rounded-2xl border border-line bg-paper p-5">
            <h2 className="text-xs font-semibold text-muted uppercase tracking-wide mb-4">Assign to</h2>
            <form action={assignTicket} className="flex gap-2">
              <input type="hidden" name="ticketId" value={id} />
              <select
                name="ownerId"
                defaultValue={ticket.ownerId ?? ""}
                className="flex-1 rounded-xl border border-line bg-paper-2 px-3 py-2 text-sm text-ink focus:border-gold focus:outline-none"
              >
                <option value="">Unassigned</option>
                {staffUsers.map(u => (
                  <option key={u.id} value={u.id}>{u.email} ({u.role})</option>
                ))}
              </select>
              <button
                type="submit"
                className="rounded-full border border-line px-4 py-2 text-sm font-medium text-ink hover:border-gold transition-colors"
              >
                Assign
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
