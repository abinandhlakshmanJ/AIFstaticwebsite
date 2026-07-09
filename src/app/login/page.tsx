"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { requestLoginOtp, verifyLoginOtp } from "./actions";
import { Button } from "@/components/ui/primitives";
import { Logo } from "@/components/site/Logo";
import { fund } from "@/content/site";

const inputClass =
  "mt-2 w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-gold";

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleRequest(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const res = await requestLoginOtp(email);
    setPending(false);
    if (res.ok) setStep("otp");
    else setError(res.error ?? "Something went wrong.");
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const res = await verifyLoginOtp(email, code);
    setPending(false);
    if (res.ok) {
      const staff = ["ADMIN", "OPS", "KYC_AGENT", "FINANCE"];
      router.push(staff.includes(res.role ?? "") ? "/admin" : "/dashboard");
    } else {
      setError(res.error ?? "Invalid code.");
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-paper-2 p-6">
      <div className="w-full max-w-md rounded-2xl border border-line bg-paper p-9 shadow-[0_8px_50px_-20px_rgba(20,34,59,0.3)]">
        <Logo height={28} />
        <h1 className="mt-7 font-display text-3xl text-ink">Investor Login</h1>
        <p className="mt-2 text-sm text-muted">
          {step === "email"
            ? "Enter your registered email to receive a one-time code."
            : `We sent a 6-digit code to ${email}.`}
        </p>

        {error && (
          <div className="mt-4 rounded-md bg-danger/10 p-3 text-sm text-danger">{error}</div>
        )}

        {step === "email" ? (
          <form onSubmit={handleRequest} className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-ink">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                placeholder="you@example.com"
              />
            </div>
            <Button type="submit" disabled={pending} className="w-full">
              {pending ? "Sending…" : "Send code"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerify} className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-ink">One-time code</label>
              <input
                inputMode="numeric"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className={`${inputClass} tracking-[0.4em]`}
                placeholder="------"
                maxLength={6}
              />
              <p className="mt-2 text-xs text-muted">
                Dev mode: the code is printed to the server console.
              </p>
            </div>
            <Button type="submit" disabled={pending} className="w-full">
              {pending ? "Verifying…" : "Verify & sign in"}
            </Button>
            <button
              type="button"
              onClick={() => { setStep("email"); setCode(""); setError(null); }}
              className="w-full text-center text-sm text-muted hover:text-ink"
            >
              Use a different email
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-muted">
          New investor?{" "}
          <Link href="/onboarding" className="font-semibold text-ink underline">
            Apply to invest
          </Link>
        </p>
      </div>
    </div>
  );
}
