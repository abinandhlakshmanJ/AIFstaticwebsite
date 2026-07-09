"use client";

import { useState } from "react";
import { requestOnboardingOtp, verifyOnboardingOtp } from "../actions";
import { Button } from "@/components/ui/primitives";

export default function DetailsPage() {
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [step, setStep] = useState<"email" | "otp">("email");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await requestOnboardingOtp(email);
      if (!result.ok) { setError(result.error ?? "Error"); return; }
      if (result.devCode) setDevCode(result.devCode);
      setStep("otp");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-normal text-ink mb-2">Your details</h1>
      <p className="text-muted mb-8">Step 1 of 9 — We'll verify your email address.</p>

      {step === "email" ? (
        <form onSubmit={handleRequestOtp} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-ink mb-1">Full legal name</label>
            <input
              type="text"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              required
              placeholder="As it appears on your PAN card"
              className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink mb-1">Mobile number</label>
            <input
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              required
              placeholder="+91 98765 43210"
              className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink mb-1">Email address</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
              className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none"
            />
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" disabled={loading}>
            {loading ? "Sending…" : "Send verification code"}
          </Button>
        </form>
      ) : (
        <form action={verifyOnboardingOtp} className="space-y-5">
          <input type="hidden" name="email" value={email} />
          <input type="hidden" name="fullName" value={fullName} />
          <input type="hidden" name="phone" value={phone} />

          <p className="text-sm text-ink-soft">
            A 6-digit code was sent to <strong>{email}</strong>.{" "}
            <button type="button" onClick={() => setStep("email")} className="underline text-ink">
              Change email
            </button>
          </p>

          {/* Dev-mode OTP display */}
          {devCode && (
            <div className="rounded-xl border border-gold/40 bg-gold/10 px-4 py-3">
              <p className="text-xs font-semibold text-gold uppercase tracking-wide mb-1">🔌 Integration: OTP (simulated)</p>
              <p className="text-sm text-ink">
                In production this code is delivered by SMS/email gateway. Demo code:{" "}
                <strong className="font-mono text-base tracking-widest">{devCode}</strong>
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-ink mb-1">Verification code</label>
            <input
              type="text"
              name="code"
              value={code}
              onChange={e => setCode(e.target.value)}
              required
              maxLength={6}
              placeholder="000000"
              className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm font-mono tracking-widest text-ink placeholder:text-muted focus:border-gold focus:outline-none"
            />
          </div>

          <Button type="submit">Verify and continue</Button>
        </form>
      )}
    </div>
  );
}
