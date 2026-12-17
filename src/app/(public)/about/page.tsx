import type { Metadata } from "next";
import { Section, Microlabel } from "@/components/ui/primitives";
import { HeroStagger, HeroItem, Reveal, StaggerGrid, StaggerItem } from "@/components/ui/motion";
// import { fund, aboutContent } from "@/content/site";

export const metadata: Metadata = { title: "About" };

const PHILOSOPHY_PILLARS = [
  {
    title: "Income with discipline",
    body: "A significant emphasis on income-oriented opportunities, assessed for credit quality before any capital is committed.",
  },
  {
    title: "Growth with patience",
    body: "A complementary allocation to Indian equities, chosen for their long-term potential and given time to compound.",
  },
  {
    title: "Research before capital",
    body: "Every decision starts with understanding the business, the borrower and the risk.",
  },
];

const KEY_RISKS = [
  { label: "Market risk", detail: "the value of investments can rise or fall." },
  { label: "Credit risk", detail: "an issuer or borrower may delay or fail to pay." },
  {
    label: "Liquidity risk",
    detail: "the fund is closed-ended; units and unlisted investments may be difficult to sell or exit.",
  },
  {
    label: "Equity risk",
    detail: "shares, particularly of smaller companies, can be volatile and thinly traded.",
  },
  {
    label: "Concentration, regulatory and tax risk",
    detail: "concentrated positions and changes in law or taxation may affect outcomes.",
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Previous About page implementation (preserved as commented out)
      <Section>
        <Microlabel>About the fund</Microlabel>
        <h1 className="max-w-4xl font-display text-5xl font-normal leading-[1.08] tracking-tight text-ink">
          {fund.name}
        </h1>
        <p className="mt-8 max-w-3xl text-xl font-light leading-relaxed text-ink-soft">
          {aboutContent.intro}
        </p>

        <div className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
          {aboutContent.pillars.map((p, i) => (
            <div key={p.title} className="bg-paper p-8">
              <span className="font-mono text-sm text-gold">0{i + 1}</span>
              <h2 className="mt-4 font-display text-2xl text-ink">{p.title}</h2>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{p.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 rounded-2xl bg-ink p-10 text-paper">
          <Microlabel>Fund snapshot</Microlabel>
          <dl className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Structure", fund.category],
              ["Minimum commitment", fund.minCommitmentLabel],
              ["Onboarding fee", fund.onboardingFeeLabel],
              ["Valuation cadence", "Quarterly · unlisted"],
            ].map(([k, v]) => (
              <div key={k} className="border-t border-paper/15 pt-4">
                <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-soft">{k}</dt>
                <dd className="mt-2 font-display text-lg text-paper">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>
      */}

      {/* About Us */}
      <Section>
        <div className="grid w-full gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          <HeroStagger className="lg:col-span-5">
            <HeroItem>
              <Microlabel>About Us</Microlabel>
            </HeroItem>
            <HeroItem>
              <h1 className="max-w-xl text-balance font-display text-4xl font-normal leading-[1.08] tracking-tight text-ink sm:text-5xl">
                Research. Trust. Forever.
              </h1>
            </HeroItem>
          </HeroStagger>

          <HeroStagger className="space-y-5 border-l-2 border-gold/70 pl-6 text-lg font-light leading-relaxed text-ink-soft sm:text-justify lg:col-span-7 lg:mt-9">
            <HeroItem>
              <p>
                Aionion Investment Managers LLP is a SEBI-registered Category II Alternative
                Investment Fund (AIF) with a flexible investment mandate across asset classes and
                markets.
              </p>
            </HeroItem>
            <HeroItem>
              <p>
                Our work rests on three words: <strong className="font-medium text-ink">Research. Trust. Forever.</strong>{" "}
                Research guides what we invest in. Trust shapes how we report to and deal with our
                investors. Forever reflects our intent to build relationships that outlast any single
                market cycle.
              </p>
            </HeroItem>
          </HeroStagger>
        </div>

        {/* Aionion Multi Strategy Fund & About the Fund */}
        <div id="about-the-fund" className="mt-20 scroll-mt-28">
          <Reveal className="relative w-full overflow-hidden rounded-2xl border border-paper/10 bg-ink p-8 text-paper shadow-[0_24px_60px_-24px_rgba(20,34,59,0.45)] sm:p-12">
            <div
              className="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full opacity-15 blur-3xl"
              style={{ background: "radial-gradient(circle, var(--gold) 0%, transparent 70%)" }}
            />
            <div className="relative">
              <Microlabel>Aionion Multi Strategy Fund</Microlabel>
              <h2 className="max-w-3xl text-balance font-display text-3xl font-normal leading-snug text-paper sm:text-4xl">
                A research-led approach to alternative investing in India.
              </h2>

              <div className="mt-10 grid gap-6 border-t border-paper/15 pt-8 lg:grid-cols-[0.3fr_0.7fr] lg:gap-12">
                <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-soft">
                  About the Fund
                </h3>
                <div className="space-y-4 text-base font-light leading-relaxed text-paper/85 sm:text-justify">
                  <p>
                    Our Category II AIF follows a closed-ended, multi-year structure. It is
                    debt-oriented, with a listed equity component for long-term growth.
                  </p>
                  <p>
                    The closed-ended design lets the investment team take a long view and deploy
                    capital in a disciplined manner, without the pressure of frequent redemptions.
                    Allocation is not fixed or rigid. It may change with market conditions and
                    investment opportunities, within the terms of the scheme documents.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Our Investment Philosophy */}
        <div className="mt-20">
          <Reveal>
            <Microlabel>Our Investment Philosophy</Microlabel>
            <p className="max-w-4xl text-balance font-display text-2xl font-normal leading-snug text-ink sm:text-3xl">
              We believe a portfolio should aim to do two jobs: seek income along the way, and build
              value over time.
            </p>
          </Reveal>

          <StaggerGrid className="mt-10 grid w-full gap-px overflow-hidden rounded-2xl border border-stone-200/90 bg-stone-200/80 shadow-[0_2px_20px_-4px_rgba(19,32,59,0.04)] md:grid-cols-3">
            {PHILOSOPHY_PILLARS.map((pillar, i) => (
              <StaggerItem
                key={pillar.title}
                className="group relative bg-paper p-8 transition-colors duration-300 hover:bg-white/80 sm:p-10"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-gold via-gold-soft to-gold transition-transform duration-300 group-hover:scale-x-100"
                />
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-stone-200/90 bg-paper-2 font-mono text-xs tabular-nums text-gold transition-colors duration-300 group-hover:border-gold/50 group-hover:bg-gold/10 group-hover:text-ink">
                    0{i + 1}
                  </span>
                  <span className="h-px w-8 bg-line transition-all duration-300 group-hover:w-12 group-hover:bg-gold" />
                </div>
                <h3 className="mt-6 text-balance font-display text-2xl text-ink">{pillar.title}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-muted sm:text-justify">{pillar.body}</p>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </Section>

      {/* Important Information and Disclaimers */}
      <Section tone="paper-2">
        <Reveal>
          <Microlabel>Important Information and Disclaimers</Microlabel>
          <div className="w-full divide-y divide-stone-200/80 rounded-2xl border border-stone-200/90 bg-paper/90 px-8 py-2 shadow-[0_2px_20px_-4px_rgba(19,32,59,0.04)] sm:px-10">
            <div className="grid gap-2 py-6 text-sm leading-relaxed text-ink-soft sm:grid-cols-[220px_1fr] sm:gap-8">
              <div className="font-semibold text-ink">Not an offer.</div>
              <p className="sm:text-justify">
                The information on this website is for general information only. It is not an offer,
                invitation, solicitation or recommendation to subscribe to units of any fund or
                scheme. Units of an AIF are offered only by private placement to eligible investors,
                through the Private Placement Memorandum (PPM) and related documents.
              </p>
            </div>

            <div className="grid gap-2 py-6 text-sm leading-relaxed text-ink-soft sm:grid-cols-[220px_1fr] sm:gap-8">
              <div className="font-semibold text-ink">Investment risks.</div>
              <div className="sm:text-justify">
                <p>AIF investments are subject to risks, including loss of capital. Key risks include:</p>
                <ul className="mt-3 list-disc space-y-1.5 pl-5">
                  {KEY_RISKS.map((risk) => (
                    <li key={risk.label}>
                      <strong className="font-medium text-ink">{risk.label}:</strong> {risk.detail}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid gap-2 py-6 text-sm leading-relaxed text-ink-soft sm:grid-cols-[220px_1fr] sm:gap-8">
              <div className="font-semibold text-ink">No assurance of returns.</div>
              <p className="sm:text-justify">
                No return, income or capital protection is assured or guaranteed. Past performance
                does not indicate future results.
              </p>
            </div>

            <div className="grid gap-2 py-6 text-sm leading-relaxed text-ink-soft sm:grid-cols-[220px_1fr] sm:gap-8">
              <div className="font-semibold text-ink">SEBI registration.</div>
              <p className="sm:text-justify">
                Registration with SEBI does not mean that SEBI has approved or endorsed the merits of
                any investment, and it is no guarantee of performance.
              </p>
            </div>

            <div className="grid gap-2 py-6 text-sm leading-relaxed text-ink-soft sm:grid-cols-[220px_1fr] sm:gap-8">
              <div className="font-semibold text-ink">Read the documents.</div>
              <p className="sm:text-justify">
                Prospective investors must read the PPM, Contribution Agreement and all scheme
                documents carefully, and consult their own legal, tax and financial advisers. If this
                website differs from the PPM, the PPM prevails.
              </p>
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
