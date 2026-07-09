"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "Overview", icon: "⊞", exact: true },
  { href: "/admin/investors", label: "Investors", icon: "◉" },
  { href: "/kyc", label: "KYC", icon: "✓" },
  { href: "/admin/valuation", label: "Prices", icon: "₹" },
  { href: "/admin/tickets", label: "Tickets", icon: "◷" },
];

export function AdminMobileNav() {
  const pathname = usePathname();
  return (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-line bg-paper/95 backdrop-blur-sm safe-area-pb">
      <div className="flex">
        {ITEMS.map(item => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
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
      </div>
    </nav>
  );
}
