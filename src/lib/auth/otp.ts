import "server-only";
import { createHash, randomInt } from "crypto";
import { prisma } from "@/lib/db/client";
import { getCommsProvider } from "@/lib/integrations/comms";

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_ATTEMPTS = 5;

function hashCode(code: string): string {
  return createHash("sha256").update(code).digest("hex");
}

// Issues a 6-digit OTP for a target (email/phone) and delivers it via comms.
// In non-production environments, the raw code is returned so the UI can show it.
export async function issueOtp(input: {
  userId?: string;
  channel: "email" | "sms";
  target: string;
  purpose: "login" | "verify_email" | "verify_phone";
}): Promise<{ devCode?: string }> {
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");

  await prisma.otpCode.create({
    data: {
      userId: input.userId,
      channel: input.channel,
      target: input.target,
      codeHash: hashCode(code),
      purpose: input.purpose,
      expiresAt: new Date(Date.now() + OTP_TTL_MS),
    },
  });

  const comms = getCommsProvider();
  const message = `Your Aionion verification code is ${code}. Valid for 5 minutes. Never share this code.`;
  if (input.channel === "sms") {
    await comms.sendSms(input.target, message);
  } else {
    await comms.sendEmail(input.target, "Your Aionion verification code", message);
  }

  if (process.env.NODE_ENV !== "production") {
    return { devCode: code };
  }
  return {};
}

// Verifies the most recent unconsumed OTP for a target/purpose.
export async function verifyOtp(input: {
  target: string;
  purpose: "login" | "verify_email" | "verify_phone";
  code: string;
}): Promise<{ ok: boolean; reason?: string }> {
  const record = await prisma.otpCode.findFirst({
    where: { target: input.target, purpose: input.purpose, consumed: false },
    orderBy: { createdAt: "desc" },
  });

  if (!record) return { ok: false, reason: "No code requested" };
  if (record.expiresAt < new Date()) return { ok: false, reason: "Code expired" };
  if (record.attempts >= MAX_ATTEMPTS) return { ok: false, reason: "Too many attempts" };

  if (record.codeHash !== hashCode(input.code)) {
    await prisma.otpCode.update({
      where: { id: record.id },
      data: { attempts: { increment: 1 } },
    });
    return { ok: false, reason: "Incorrect code" };
  }

  await prisma.otpCode.update({
    where: { id: record.id },
    data: { consumed: true },
  });
  return { ok: true };
}
