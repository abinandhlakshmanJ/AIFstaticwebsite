"use server";

import { z } from "zod";
import { prisma } from "@/lib/db/client";
import { issueOtp, verifyOtp } from "@/lib/auth/otp";
import { createSession } from "@/lib/auth/session";
import { audit } from "@/lib/audit";

const emailSchema = z.string().email();

// Step 1 — request an OTP. Only existing users can log in; investors are created
// during onboarding. We return ok regardless of existence to avoid leaking which
// emails are registered, but only actually send when the user exists.
export async function requestLoginOtp(
  email: string,
): Promise<{ ok: boolean; error?: string }> {
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) return { ok: false, error: "Enter a valid email address." };

  const user = await prisma.user.findUnique({ where: { email: parsed.data } });
  if (user) {
    await issueOtp({
      userId: user.id,
      channel: "email",
      target: parsed.data,
      purpose: "login",
    });
  }
  return { ok: true };
}

// Step 2 — verify the OTP and create a session. Returns the role so the client
// can route to the correct landing page.
export async function verifyLoginOtp(
  email: string,
  code: string,
): Promise<{ ok: boolean; role?: string; error?: string }> {
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) return { ok: false, error: "Invalid request." };

  const result = await verifyOtp({ target: parsed.data, purpose: "login", code });
  if (!result.ok) return { ok: false, error: result.reason ?? "Invalid code." };

  const user = await prisma.user.findUnique({ where: { email: parsed.data } });
  if (!user) return { ok: false, error: "Account not found." };

  await createSession({ userId: user.id, role: user.role, email: user.email });
  await audit({ actorId: user.id, action: "auth.login", entity: `User:${user.id}` });

  return { ok: true, role: user.role };
}
