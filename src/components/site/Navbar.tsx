"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Container, Button } from "@/components/ui/primitives";
import { EDITORIAL_EASE } from "@/components/ui/motion";
import { Logo } from "./Logo";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/team", label: "Investment Team" },
  // { href: "/portfolio", label: "Portfolio" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 8);
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-[#FAF9F6]/85 backdrop-blur-md transition-[border-color,box-shadow] duration-300 ${
        scrolled
          ? "border-stone-200/70 shadow-[0_2px_18px_-6px_rgba(19,32,59,0.08)]"
          : "border-transparent"
      }`}
    >
      <Container className="flex h-20 items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr]">
        <div className="justify-self-start">
          <Logo height={68} className="h-12 w-auto sm:h-[68px]" />
        </div>

        <nav className="hidden items-center justify-self-center gap-7 md:flex lg:gap-9">
          {navLinks.map((l) => {
            const isActive =
              l.href === "/"
                ? pathname === "/"
                : pathname === l.href || pathname.startsWith(`${l.href}/`);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`relative py-1.5 text-sm font-medium transition-colors duration-200 ${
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

        <div className="flex items-center gap-4 justify-self-end">
          <Button href="/login" variant="primary">
            Investor Login
          </Button>
          {/* <Button href="/onboarding" variant="primary">
            Apply to Invest
          </Button> */}
        </div>
      </Container>
    </header>
  );
}
