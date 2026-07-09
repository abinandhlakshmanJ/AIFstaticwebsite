import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/site/Logo";
import { StepNav } from "./StepNav";

export default function OnboardingApplyLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-paper flex flex-col">
      {/* Top bar */}
      <header className="border-b border-line bg-paper py-4 px-6 flex items-center justify-between sticky top-0 z-20">
        <Logo height={26} href="/" />
        <span className="text-xs font-semibold text-muted uppercase tracking-widest">Investor Onboarding</span>
        <div className="flex items-center gap-4 text-xs text-muted">
          <Link href="/contact" className="hover:text-ink transition-colors">Help</Link>
          <Link href="/" className="hover:text-ink transition-colors">← Site</Link>
        </div>
      </header>

      {/* Security notice — slim */}
      <div className="border-b border-gold/20 bg-gold/5 px-6 py-2 text-xs text-ink-soft text-center">
        <span className="text-gold font-semibold">🔒 Security:</span>{" "}
        Upload documents only here on this official portal. Aionion will never ask you to share documents over email, WhatsApp, or phone.
      </div>

      {/* Body: sidebar + content */}
      <div className="flex flex-1 mx-auto w-full max-w-4xl px-6 pb-24">
        <StepNav />

        {/* Divider */}
        <div className="hidden sm:block w-px bg-line mx-2 my-8" />

        {/* Page content */}
        <main className="flex-1 py-8 sm:py-10 min-w-0 sm:pl-8">
          {children}
        </main>
      </div>
    </div>
  );
}
