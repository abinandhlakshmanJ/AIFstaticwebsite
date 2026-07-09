import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/site/Logo";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/client";
import { ClientMobileNav } from "./ClientMobileNav";

const NAV_ITEMS = [
  { href: "/client", label: "Overview", icon: "◈", exact: true },
  { href: "/client?tab=portfolio", label: "Portfolio", icon: "◎" },
  { href: "/client?tab=documents", label: "Documents", icon: "◻" },
  { href: "/client?tab=support", label: "Support", icon: "◷" },
];

export default async function ClientLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  const investor = session
    ? await prisma.investor.findFirst({ where: { userId: session.userId } })
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-paper">
      {/* Top bar */}
      <header className="border-b border-line bg-paper py-3 px-6 flex items-center justify-between gap-4 sticky top-0 z-40">
        <div className="flex items-center gap-6">
          <Logo height={22} href="/" />
          <span className="hidden sm:block text-xs font-semibold text-muted uppercase tracking-widest">
            Investor Portal
          </span>
        </div>
        <div className="flex items-center gap-4">
          {investor && (
            <span className="text-xs text-muted hidden sm:block">
              {investor.fullName}
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
              investor?.status === "ACTIVE"
                ? "bg-success/10 text-success"
                : "bg-warning/10 text-warning"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                investor?.status === "ACTIVE" ? "bg-success" : "bg-warning"
              }`}
            />
            {investor?.status?.replace(/_/g, " ") ?? "Loading"}
          </span>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar */}
        <nav className="w-56 shrink-0 border-r border-line bg-paper py-6 px-3 hidden sm:flex flex-col gap-1 sticky top-[53px] self-start h-[calc(100vh-53px)] overflow-y-auto">
          {NAV_ITEMS.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ink-soft hover:bg-line/50 hover:text-ink transition-colors"
            >
              <span className="text-base opacity-60">{item.icon}</span>
              {item.label}
            </Link>
          ))}

          <div className="mt-auto pt-6 border-t border-line">
            <Link
              href="/onboarding/apply"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs text-muted hover:text-ink transition-colors"
            >
              ↩ Resume application
            </Link>
            <Link
              href="/"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs text-muted hover:text-ink transition-colors"
            >
              ← Public site
            </Link>
          </div>
        </nav>

        {/* Main */}
        <main className="flex-1 p-4 sm:p-8 pb-24 sm:pb-8 max-w-5xl min-w-0">
          {children}
        </main>
      </div>

      {/* Mobile bottom nav */}
      <ClientMobileNav />
    </div>
  );
}
