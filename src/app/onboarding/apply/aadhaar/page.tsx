import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/client";
import { submitAadhaar } from "../actions";
import { Button } from "@/components/ui/primitives";

export default async function AadhaarPage() {
  const session = await getSession();
  if (!session || session.role !== "INVESTOR") redirect("/onboarding/apply/details");

  const investor = await prisma.investor.findFirst({ where: { userId: session.userId } });
  if (!investor) redirect("/onboarding/apply/details");

  return (
    <div>
      <h1 className="font-display text-3xl font-normal text-ink mb-2">Aadhaar verification</h1>
      <p className="text-muted mb-8">Step 3 of 8 — Verify your identity via DigiLocker. Your Aadhaar number is never stored.</p>

      {/* DigiLocker integration card */}
      <div className="mb-6 rounded-2xl border border-gold/40 bg-gold/10 px-6 py-5">
        <p className="text-xs font-semibold text-gold uppercase tracking-wide mb-3">🔌 Integration — DigiLocker / Aadhaar (simulated)</p>
        <p className="text-sm text-ink-soft mb-4">
          In production, clicking the button below redirects you to <strong>DigiLocker</strong>, where you authenticate with your Aadhaar-linked mobile OTP. DigiLocker returns a signed XML to us — the raw 12-digit number never touches our servers. Only the last 4 digits and the verification result are stored.
        </p>
        <div className="grid sm:grid-cols-3 gap-3 text-xs text-muted">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-success shrink-0" />
            UIDAI-approved flow
          </div>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-success shrink-0" />
            Raw Aadhaar never stored
          </div>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-success shrink-0" />
            Aadhaar Act 2016 compliant
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className="mb-6 rounded-xl border border-line bg-paper-2 p-5">
        <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-4">How this works</p>
        <ol className="space-y-3">
          {[
            { n: "1", text: "You are redirected to DigiLocker and log in with your Aadhaar-linked mobile number." },
            { n: "2", text: "DigiLocker returns a digitally signed Aadhaar XML to Aionion via a secure callback." },
            { n: "3", text: "We store only the last 4 digits of your Aadhaar and the verification result — nothing else." },
            { n: "4", text: "The XML is forwarded to our KYC provider for name and photo matching." },
          ].map(step => (
            <li key={step.n} className="flex items-start gap-3 text-sm text-ink-soft">
              <span className="shrink-0 h-5 w-5 rounded-full bg-line text-[10px] font-bold text-muted flex items-center justify-center mt-0.5">
                {step.n}
              </span>
              {step.text}
            </li>
          ))}
        </ol>
      </div>

      {/* Demo form: just last 4 digits */}
      <form action={submitAadhaar} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-ink mb-1">
            Aadhaar last 4 digits
            <span className="ml-2 text-xs font-normal text-muted">(demo only — production uses DigiLocker redirect)</span>
          </label>
          <input
            type="text"
            name="aadhaarLast4"
            required
            defaultValue={investor.aadhaarLast4 ?? ""}
            placeholder="XXXX"
            maxLength={4}
            pattern="[0-9]{4}"
            className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm font-mono text-ink placeholder:text-muted focus:border-gold focus:outline-none"
          />
          <p className="mt-1 text-xs text-muted">Full Aadhaar number is never stored — only last 4 digits are retained for reference.</p>
        </div>

        <Button type="submit" variant="gold">Simulate DigiLocker verification →</Button>
      </form>
    </div>
  );
}
