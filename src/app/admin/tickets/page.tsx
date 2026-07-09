import { requireStaff } from "@/lib/rbac";
import { prisma } from "@/lib/db/client";
import Link from "next/link";
import { Badge } from "@/components/ui/primitives";

export default async function TicketsPage() {
  await requireStaff();

  const tickets = await prisma.resolutionTicket.findMany({
    include: {
      investor: true,
      owner: true,
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { updatedAt: "desc" },
  });

  const open = tickets.filter(t => t.status === "OPEN" || t.status === "IN_PROGRESS");
  const other = tickets.filter(t => t.status !== "OPEN" && t.status !== "IN_PROGRESS");

  const typeColors: Record<string, "danger" | "warning" | "neutral" | "gold"> = {
    ESCALATION: "danger",
    COMPLAINT: "warning",
    TERMINATION: "neutral",
    TRANSFER: "neutral",
  };

  const statusColors: Record<string, "warning" | "neutral" | "success" | "gold"> = {
    OPEN: "warning",
    IN_PROGRESS: "warning",
    AWAITING_INVESTOR: "gold",
    RESOLVED: "success",
    CLOSED: "neutral",
  };

  return (
    <div>
      <div className="mb-6">
        <p className="microlabel mb-1">Resolution</p>
        <h1 className="font-display text-3xl font-normal text-ink">Tickets</h1>
        <p className="text-sm text-muted mt-1">{open.length} open · {other.length} resolved/closed</p>
      </div>

      {open.length > 0 && (
        <div className="mb-8 space-y-3">
          <h2 className="text-sm font-semibold text-ink">Active tickets</h2>
          {open.map(t => (
            <TicketCard key={t.id} ticket={t} typeColors={typeColors} statusColors={statusColors} />
          ))}
        </div>
      )}

      {other.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-muted">Resolved / closed</h2>
          {other.map(t => (
            <TicketCard key={t.id} ticket={t} typeColors={typeColors} statusColors={statusColors} />
          ))}
        </div>
      )}

      {tickets.length === 0 && (
        <div className="rounded-2xl border border-line bg-paper p-8 text-center text-muted text-sm">
          No tickets yet.
        </div>
      )}
    </div>
  );
}

function TicketCard({
  ticket,
  typeColors,
  statusColors,
}: {
  ticket: {
    id: string;
    type: string;
    subject: string;
    status: string;
    priority: string;
    createdAt: Date;
    slaDueAt: Date | null;
    investor: { fullName: string; email: string };
    owner: { email: string } | null;
    messages: { body: string; createdAt: Date }[];
  };
  typeColors: Record<string, "danger" | "warning" | "neutral" | "gold">;
  statusColors: Record<string, "warning" | "neutral" | "success" | "gold">;
}) {
  const isOverdue = ticket.slaDueAt && ticket.slaDueAt < new Date() && ticket.status !== "RESOLVED" && ticket.status !== "CLOSED";

  return (
    <div className={`rounded-2xl border bg-paper p-5 ${isOverdue ? "border-danger/30" : "border-line"}`}>
      <div className="flex items-start justify-between gap-4 flex-wrap mb-2">
        <div>
          <Link href={`/admin/tickets/${ticket.id}`} className="font-semibold text-ink hover:text-gold">
            {ticket.subject}
          </Link>
          <p className="text-xs text-muted mt-0.5">
            {ticket.investor.fullName} · {ticket.investor.email}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Badge tone={typeColors[ticket.type] ?? "neutral"}>{ticket.type.replace(/_/g, " ")}</Badge>
          <Badge tone={statusColors[ticket.status] ?? "neutral"}>{ticket.status.replace(/_/g, " ")}</Badge>
          {ticket.priority === "high" && <Badge tone="danger">High priority</Badge>}
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 text-xs text-muted">
        <span>
          {ticket.owner ? `Owner: ${ticket.owner.email}` : "Unassigned"}
          {ticket.slaDueAt && (
            <span className={isOverdue ? " text-danger" : ""}>
              {" · "}SLA: {ticket.slaDueAt.toLocaleDateString("en-IN")}
              {isOverdue ? " (overdue)" : ""}
            </span>
          )}
        </span>
        <Link href={`/admin/tickets/${ticket.id}`} className="rounded-full border border-line px-3 py-1 hover:border-gold hover:text-gold transition-colors">
          View →
        </Link>
      </div>
    </div>
  );
}
