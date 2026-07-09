import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/site/Logo";
import { getSession } from "@/lib/auth/session";

const NAV = [
  { href: "/kyc", label: "Review Queue" },
];

export default async function KycLayout({ children }: { children: ReactNode }) {
  const session = await getSession();

  return (
    <div className="min-h-screen flex flex-col bg-paper">
      {/* Top bar */}
      <header className="border-b border-line bg-ink py-3 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
        <div className="flex items-center gap-4 sm:gap-6">
          <Logo height={24} invert href="/" />
          <span className="hidden sm:block text-xs font-semibold text-paper/50 uppercase tracking-widest">KYC Review</span>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="text-xs text-paper/60 truncate max-w-[140px] sm:max-w-none">
            {session?.email} · {session?.role}
          </span>
          <Link href="/admin" className="text-xs text-paper/50 hover:text-paper transition-colors whitespace-nowrap">
            Back Office ↗
          </Link>
        </div>
      </header>

      {/* Mobile nav strip — only visible on small screens */}
      <div className="sm:hidden border-b border-line bg-paper-2 flex items-center px-4 gap-4 overflow-x-auto">
        {NAV.map(item => (
          <Link
            key={item.href}
            href={item.href}
            className="py-2.5 text-sm font-medium text-ink whitespace-nowrap border-b-2 border-gold"
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className="flex flex-1">
        {/* Sidebar — desktop only */}
        <nav className="w-52 shrink-0 border-r border-line bg-paper-2 py-6 px-4 space-y-1 hidden sm:block sticky top-[49px] self-start h-[calc(100vh-49px)] overflow-y-auto">
          {NAV.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-lg px-3 py-2 text-sm text-ink-soft hover:bg-line/60 hover:text-ink transition-colors"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-4 mt-4 border-t border-line">
            <Link href="/admin" className="block rounded-lg px-3 py-2 text-xs text-muted hover:text-ink">
              ← Back Office
            </Link>
          </div>
        </nav>

        <main className="flex-1 p-4 sm:p-8 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
