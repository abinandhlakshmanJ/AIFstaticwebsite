import Link from "next/link";
import { Container, Button } from "@/components/ui/primitives";
import { Logo } from "./Logo";

const navLinks = [
  { href: "/about", label: "About" },
  { href: "/team", label: "Investment Team" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/80 backdrop-blur-md">
      <Container className="flex h-20 items-center justify-between">
        <Logo height={30} />

        <nav className="hidden items-center gap-9 md:flex">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-ink-soft transition-colors hover:text-ink"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="hidden text-sm font-medium text-ink transition-colors hover:text-gold sm:block"
          >
            Investor Login
          </Link>
          <Button href="/onboarding" variant="primary">
            Apply to Invest
          </Button>
        </div>
      </Container>
    </header>
  );
}
