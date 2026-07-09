import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import { createSession } from "@/lib/auth/session";

// Dev-only endpoint: sets a session for any seeded user by email.
// NEVER ship this to production.
export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available in production" }, { status: 403 });
  }
  const { email } = await req.json();
  if (!email) return NextResponse.json({ error: "email required" }, { status: 400 });

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  await createSession({ userId: user.id, role: user.role, email: user.email });
  return NextResponse.json({ ok: true, role: user.role });
}
