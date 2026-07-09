import "server-only";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { getSession, type SessionPayload } from "@/lib/auth/session";

// Role groupings for back-office access.
export const STAFF_ROLES: Role[] = ["KYC_AGENT", "OPS", "FINANCE", "ADMIN"];

// Require any authenticated session; redirect to login otherwise.
export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

// Require the session to have one of the allowed roles; otherwise redirect.
export async function requireRole(allowed: Role[]): Promise<SessionPayload> {
  const session = await requireSession();
  if (!allowed.includes(session.role)) redirect("/unauthorized");
  return session;
}

export async function requireInvestor(): Promise<SessionPayload> {
  return requireRole(["INVESTOR"]);
}

export async function requireStaff(): Promise<SessionPayload> {
  return requireRole(STAFF_ROLES);
}
