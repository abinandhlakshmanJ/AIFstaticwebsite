"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Container, Button } from "@/components/ui/primitives";
import { EDITORIAL_EASE } from "@/components/ui/motion";
import { Logo } from "./Logo";
import { AccessibilityManager } from "./AccessibilityManager";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/team", label: "Investment Team" },
  // { href: "/portfolio", label: "Portfolio" },
  { href: "/contact", label: "Contact" },
];

function isNavActive(pathname: string, href: string) {
  return href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 8);
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [mobileOpen]);

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-50 border-b bg-[#FAF9F6]/90 backdrop-blur-md transition-[border-color,box-shadow] duration-300 ${
        scrolled || mobileOpen
          ? "border-stone-200/70 shadow-[0_2px_18px_-6px_rgba(19,32,59,0.08)]"
          : "border-transparent"
      }`}
    >
      <Container className="flex min-h-20 items-center justify-between gap-2 py-2 sm:gap-3">
        <div className="flex min-w-0 shrink flex-col items-start">
          <Logo height={56} className="h-9 w-auto sm:h-[52px]" />
          <span className="mt-0.5 text-[9px] font-semibold uppercase leading-tight tracking-[0.06em] text-ink/80 sm:text-[10.5px] sm:tracking-[0.11em]">
            Aionion Investment Managers LLP
          </span>
        </div>

        <nav
          aria-label="Primary"
          className="hidden flex-1 items-center justify-center gap-7 md:flex lg:gap-10"
        >
          {navLinks.map((l) => {
            const isActive = isNavActive(pathname, l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`relative py-1.5 text-base font-medium transition-colors duration-200 ${
                  isActive
                    ? "text-ink"
                    : "text-ink-soft hover:text-ink after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:origin-left after:scale-x-0 after:rounded-full after:bg-gold/75 after:transition-transform after:duration-300 hover:after:scale-x-100"
                }`}
              >
                {l.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-underline"
                    transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                    className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-ink via-gold to-gold-soft"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3.5">
          <AccessibilityManager />
          <Button
            href="/login"
            variant="primary"
            className="hidden px-6 py-3 text-sm md:inline-flex"
          >
            Investor Login
          </Button>
          {/* <Button href="/onboarding" variant="primary">
            Apply to Invest
          </Button> */}
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-200 md:hidden ${
              mobileOpen
                ? "border-ink bg-ink text-gold-soft shadow-sm"
                : "border-line-strong bg-paper-2/70 text-ink hover:border-gold hover:bg-paper-2"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </Container>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
            className="overflow-hidden border-t border-gold/30 bg-paper/95 shadow-[0_14px_30px_-14px_rgba(20,34,59,0.2)] md:hidden"
          >
            <Container className="flex flex-col gap-1.5 py-3.5">
              {navLinks.map((l) => {
                const isActive = isNavActive(pathname, l.href);
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-ink text-paper shadow-xs"
                        : "text-ink-soft hover:bg-paper-2 hover:text-ink"
                    }`}
                  >
                    <span>{l.label}</span>
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-gold-soft" />
                    )}
                  </Link>
                );
              })}
              <div className="mt-1.5 border-t border-stone-200/80 pt-2.5 md:hidden">
                <Button
                  href="/login"
                  variant="primary"
                  className="w-full justify-center py-2.5 text-sm"
                >
                  Investor Login
                </Button>
              </div>
            </Container>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
