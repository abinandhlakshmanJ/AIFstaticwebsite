import Link from "next/link";
import { Container } from "@/components/ui/primitives";
import { Logo } from "./Logo";
import { fund } from "@/content/site";

export function Footer() {
  return (
    <footer className="mt-auto bg-ink text-paper/70">
      <Container className="py-16">
        <div className="grid gap-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo height={32} invert href={null} />
            <p className="mt-6 max-w-md font-display text-lg leading-relaxed text-paper/90">
              {fund.tagline}
            </p>
            <p className="mt-5 text-xs tracking-wide text-paper/50">
              {fund.category} · SEBI Reg. No. {fund.sebiRegNo}
            </p>
          </div>

          <div>
            <div className="microlabel text-gold-soft">Explore</div>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link href="/about" className="hover:text-paper">About</Link></li>
              <li><Link href="/team" className="hover:text-paper">Investment Team</Link></li>
              <li><Link href="/portfolio" className="hover:text-paper">Portfolio</Link></li>
              <li><Link href="/contact" className="hover:text-paper">Contact</Link></li>
            </ul>
          </div>

          <div>
            <div className="microlabel text-gold-soft">Investors</div>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link href="/onboarding" className="hover:text-paper">Apply to Invest</Link></li>
              <li><Link href="/login" className="hover:text-paper">Investor Login</Link></li>
              <li><a href={`mailto:${fund.email}`} className="hover:text-paper">{fund.email}</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-14 border-t border-paper/10 pt-7">
          <p className="max-w-3xl text-xs leading-relaxed text-paper/55">
            <strong className="text-paper/80">Security notice:</strong> Upload your KYC
            documents only on this official portal. {fund.shortName} will never ask you to
            share your Aadhaar, PAN, ITR, or selfie over email, WhatsApp, or phone.
          </p>
          <p className="mt-4 text-xs text-paper/40">
            © {new Date().getFullYear()} {fund.name}. Investments in alternative
            investment funds are subject to risks. This website does not constitute an offer
            or solicitation. Read all scheme-related documents carefully.
          </p>
        </div>
      </Container>
    </footer>
  );
}
