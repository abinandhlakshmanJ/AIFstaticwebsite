"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

const VISIBLE_STEPS = [
  {
    label: "Details",
    sub: "Email & identity",
    paths: ["/onboarding/apply/details"],
  },
  {
    label: "Documents",
    sub: "PAN · ITR",
    paths: ["/onboarding/apply/documents"],
  },
  {
    label: "Aadhaar",
    sub: "DigiLocker verification",
    paths: ["/onboarding/apply/aadhaar"],
  },
  {
    label: "Selfie",
    sub: "Liveness check",
    paths: ["/onboarding/apply/selfie"],
  },
  {
    label: "Consent",
    sub: "Data permissions",
    paths: ["/onboarding/apply/review"],
  },
  {
    label: "KYC",
    sub: "Identity verification",
    paths: ["/onboarding/apply/kyc"],
  },
  {
    label: "Payment & Agreement",
    sub: "₹2,00,000 fee · e-sign",
    paths: [
      "/onboarding/apply/payment",
      "/onboarding/apply/commitment",
      "/onboarding/apply/agreement",
    ],
  },
  {
    label: "Done",
    sub: "",
    paths: ["/onboarding/apply/done"],
  },
];

// Full URL sequence for prev/next navigation
const URL_SEQUENCE = [
  "/onboarding/apply/details",
  "/onboarding/apply/documents",
  "/onboarding/apply/aadhaar",
  "/onboarding/apply/selfie",
  "/onboarding/apply/review",
  "/onboarding/apply/kyc",
  "/onboarding/apply/payment",
  "/onboarding/apply/done",
];

export function StepNav() {
  const pathname = usePathname();

  const activeVisibleIdx = VISIBLE_STEPS.findIndex(s =>
    s.paths.some(p => pathname.startsWith(p))
  );

  const seqIdx = URL_SEQUENCE.findIndex(u => pathname.startsWith(u));
  const prevUrl = seqIdx > 0 ? URL_SEQUENCE[seqIdx - 1] : null;
  const nextUrl = seqIdx >= 0 && seqIdx < URL_SEQUENCE.length - 1 ? URL_SEQUENCE[seqIdx + 1] : null;

  const isDone = pathname.startsWith("/onboarding/apply/done");

  return (
    <>
      {/* ── Left sidebar steps ── */}
      <nav className="w-56 shrink-0 py-8 pr-6 hidden sm:block">
        <ol className="space-y-1">
          {VISIBLE_STEPS.map((step, i) => {
            const isActive = i === activeVisibleIdx;
            const isDoneStep = step.label === "Done";
            const isCompleted = i < activeVisibleIdx;

            return (
              <li key={step.label}>
                <div
                  className={`flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                    isActive
                      ? "bg-gold/10 border-l-2 border-gold"
                      : "border-l-2 border-transparent"
                  }`}
                >
                  <div
                    className={`shrink-0 mt-0.5 h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      isCompleted
                        ? "bg-success text-paper"
                        : isActive
                        ? "bg-gold text-paper"
                        : "bg-line text-muted"
                    }`}
                  >
                    {isCompleted ? "✓" : isDoneStep ? "★" : i + 1}
                  </div>

                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium leading-tight ${
                        isActive
                          ? "text-gold"
                          : isCompleted
                          ? "text-ink"
                          : "text-muted"
                      }`}
                    >
                      {step.label}
                    </p>
                    {step.sub && (
                      <p className="text-[10px] text-muted mt-0.5 leading-tight">
                        {step.sub}
                      </p>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <p className="mt-6 pl-3 text-[10px] text-muted">
          Step {Math.max(activeVisibleIdx + 1, 1)} of {VISIBLE_STEPS.length}
        </p>
      </nav>

      {/* ── Bottom prev/next bar ── */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-line bg-paper/95 backdrop-blur-sm px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {prevUrl ? (
            <Link
              href={prevUrl}
              className="flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-medium text-ink-soft hover:border-ink hover:text-ink transition-colors"
            >
              ← Back
            </Link>
          ) : (
            <span className="flex items-center gap-2 rounded-full border border-line/40 px-4 py-2 text-sm font-medium text-line cursor-not-allowed">
              ← Back
            </span>
          )}
        </div>

        {/* Step dots */}
        <div className="flex items-center gap-1.5">
          {VISIBLE_STEPS.map((_, i) => (
            <div
              key={i}
              className={`rounded-full transition-all ${
                i === activeVisibleIdx
                  ? "h-2 w-4 bg-gold"
                  : i < activeVisibleIdx
                  ? "h-2 w-2 bg-success/60"
                  : "h-2 w-2 bg-line"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-3">
          {nextUrl ? (
            <Link
              href={nextUrl}
              className="flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper hover:bg-ink-soft transition-colors"
            >
              Next →
            </Link>
          ) : (
            <span className="flex items-center gap-2 rounded-full border border-line/40 px-4 py-2 text-sm font-medium text-line cursor-not-allowed">
              Next →
            </span>
          )}
        </div>
      </div>
    </>
  );
}
