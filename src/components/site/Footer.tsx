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
            <Logo height={72} invert href={null} />
            <p className="mt-3 text-sm font-semibold uppercase tracking-[0.12em] text-paper/95 sm:text-base">
              {fund.managerName}
            </p>
            <p className="mt-5 max-w-md font-display text-lg leading-relaxed text-paper/90">
              {fund.tagline}
            </p>
            <p className="mt-5 text-xs tracking-wide text-paper/50 tabular-nums">
              {fund.category} · SEBI Reg. No. {fund.sebiRegNo}
            </p>

            <div className="mt-6 space-y-2.5 text-sm text-paper/80">
              <div className="flex items-center gap-2.5">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 shrink-0 text-paper/65"
                  aria-hidden="true"
                >
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                <a href={`mailto:${fund.email}`} className="hover:text-paper">
                  {fund.email}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 shrink-0 text-paper/65"
                  aria-hidden="true"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <a href={`tel:${fund.phone.replace(/\s+/g, "")}`} className="tabular-nums hover:text-paper">
                  {fund.phone}
                </a>
              </div>
              <div className="flex items-start gap-2.5">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mt-0.5 h-4 w-4 shrink-0 text-paper/65"
                  aria-hidden="true"
                >
                  <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <div className="leading-relaxed">
                  {fund.addressLines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="microlabel text-gold-soft">Explore</div>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link href="/" className="hover:text-paper">Home</Link></li>
              <li><Link href="/about" className="hover:text-paper">About</Link></li>
              <li><Link href="/team" className="hover:text-paper">Investment Team</Link></li>
              {/* <li><Link href="/portfolio" className="hover:text-paper">Portfolio</Link></li> */}
              <li><Link href="/contact" className="hover:text-paper">Contact</Link></li>
              <li><Link href="/login" className="hover:text-paper">Investor Login</Link></li>
            </ul>
          </div>

          <div>
            <div className="microlabel text-gold-soft">Support</div>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href={`mailto:${fund.supportEmail}`} className="hover:text-paper">
                  {fund.supportEmail}
                </a>
              </li>
            </ul>

            <div className="mt-8">
              <div className="microlabel text-gold-soft">Compliance</div>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link href="/compliance" className="hover:text-paper">
                    Compliance Disclosures
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-paper/10 pt-7">
          {/* <p className="max-w-3xl text-xs leading-relaxed text-paper/55">
            <strong className="text-paper/80">Security notice:</strong> Upload your KYC
            documents only on this official portal. {fund.shortName} will never ask you to
            share your Aadhaar, PAN, ITR, or selfie over email, WhatsApp, or phone.
          </p> */}
          <p className="text-xs text-paper/40 tabular-nums">
            © {new Date().getFullYear()} {fund.name}. Investments in alternative
            investment funds are subject to risks. This website does not constitute an offer
            or solicitation. Read all scheme-related documents carefully.
          </p>
        </div>
      </Container>
    </footer>
  );
}
