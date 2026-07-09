"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

const ITEMS = [
  { href: "/client", label: "Overview", icon: "◈", tab: null },
  { href: "/client?tab=portfolio", label: "Portfolio", icon: "◎", tab: "portfolio" },
  { href: "/client?tab=documents", label: "Documents", icon: "◻", tab: "documents" },
  { href: "/client?tab=support", label: "Support", icon: "◷", tab: "support" },
];

function NavLinks() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab");

  return (
    <>
      {ITEMS.map(item => {
        const isActive = item.tab === null ? !tab : tab === item.tab;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex-1 flex flex-col items-center gap-0.5 py-2.5 px-1 transition-colors ${
              isActive ? "text-gold" : "text-muted"
            }`}
          >
            <span className="text-lg leading-none">{item.icon}</span>
            <span className="text-[10px] font-medium leading-none mt-0.5">{item.label}</span>
          </Link>
        );
      })}
    </>
  );
}

export function ClientMobileNav() {
  return (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-line bg-paper/95 backdrop-blur-sm">
      <div className="flex">
        <Suspense
          fallback={ITEMS.map(item => (
            <span key={item.href} className="flex-1 flex flex-col items-center gap-0.5 py-2.5 px-1 text-muted">
              <span className="text-lg leading-none">{item.icon}</span>
              <span className="text-[10px] font-medium leading-none mt-0.5">{item.label}</span>
            </span>
          ))}
        >
          <NavLinks />
        </Suspense>
      </div>
    </nav>
  );
}
