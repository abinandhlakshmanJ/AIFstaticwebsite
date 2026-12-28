import type { Metadata } from "next";
import { Section, Microlabel } from "@/components/ui/primitives";
import { HeroStagger, HeroItem, Reveal, StaggerGrid, StaggerItem } from "@/components/ui/motion";
import {
  aboutContent,
  fund,
  schemeDetails,
  investmentProfile,
  keyRisks,
} from "@/content/site";

export const metadata: Metadata = { title: "About" };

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
              <p>{aboutContent.intro}</p>
            </HeroItem>
            <HeroItem>
              <p>
                Our work rests on three words:{" "}
                <strong className="font-medium text-ink">Research</strong> guides what we invest in.{" "}
                <strong className="font-medium text-ink">Trust</strong> shapes how we report to
                investors and deal with them.{" "}
                <strong className="font-medium text-ink">Forever</strong> reflects our intent to
                build relationships that outlast a single market cycle.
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
              <Microlabel>About the fund</Microlabel>
              <h2 className="max-w-3xl text-balance font-display text-3xl font-normal leading-snug text-paper sm:text-4xl">
                Aionion Multi Strategy Fund
              </h2>

              <div className="mt-10 grid gap-6 border-t border-paper/15 pt-8 lg:grid-cols-[0.3fr_0.7fr] lg:gap-12">
                <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-soft">
                  Structure &amp; Registration
                </h3>
                <div className="space-y-4 text-base font-light leading-relaxed text-paper/85 sm:text-justify">
                  <p>
                    Aionion Multi Strategy Fund is a Category II Alternative Investment Fund
                    organised as a private contributory trust under the Indian Trusts Act, 1882.
                    Its Trustee is Orbis Trusteeship Services Private Limited. Its first scheme is
                    Aionion Debt Fund 1 (Scheme-I).
                  </p>
                  <p>
                    The fund is registered with SEBI under the SEBI (Alternative Investment Funds)
                    Regulations, 2012. Registration does not guarantee any return.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* About the scheme: Aionion Debt Fund 1 (Scheme-I) */}
        <div id="scheme-1" className="mt-20 scroll-mt-28">
          <Reveal>
            <Microlabel>About the scheme</Microlabel>
            <h2 className="max-w-3xl text-balance font-display text-3xl font-normal leading-snug text-ink sm:text-4xl">
              Aionion Debt Fund 1 (Scheme-I)
            </h2>
            <p className="mt-4 w-full text-base font-light leading-relaxed text-ink-soft sm:text-justify">
              Scheme-I is a closed-ended scheme that invests primarily in debt and debt-like
              instruments of Indian companies, with a listed-equity component for long-term growth.
              Units are offered only by private placement to eligible investors under the PPM.
            </p>
          </Reveal>

          <Reveal className="mt-8 overflow-hidden rounded-2xl border border-stone-200/90 bg-stone-200/80 shadow-[0_2px_20px_-4px_rgba(19,32,59,0.04)]">
            <div className="flex items-center justify-between border-b border-stone-200/90 bg-paper-2 px-6 py-3.5 sm:px-8">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                Scheme Features
              </span>
              <span className="text-[11px] uppercase tracking-[0.12em] text-muted">
                Per PPM unless marked
              </span>
            </div>
            <dl className="grid gap-px sm:grid-cols-2 lg:grid-cols-4">
              {schemeDetails.map((row) => (
                <div
                  key={row.feature}
                  className="flex flex-col bg-paper p-6 transition-colors duration-200 hover:bg-white/90 sm:p-7"
                >
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
                    {row.feature}
                  </dt>
                  <dd className="mt-2.5 text-[0.95rem] leading-relaxed text-ink tabular-nums">
                    {row.detail}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        {/* Investment profile */}
        <div id="investment-profile" className="mt-20 scroll-mt-28">
          <Reveal>
            <Microlabel>Investment profile</Microlabel>
            <p className="mt-2 w-full text-base font-light leading-relaxed text-ink-soft sm:text-justify">
              {investmentProfile.intro}
            </p>
          </Reveal>

          <StaggerGrid className="mt-8 grid w-full items-stretch gap-6 md:grid-cols-3">
            {investmentProfile.bullets.map((item) => (
              <StaggerItem
                key={item.title}
                className="flex h-full flex-col rounded-2xl border border-stone-200/90 bg-paper/80 p-7 shadow-[0_2px_20px_-4px_rgba(19,32,59,0.04)]"
              >
                <h3 className="font-display text-xl text-ink">{item.title}</h3>
                <p className="mt-2.5 text-[0.95rem] leading-relaxed text-muted sm:text-justify">
                  {item.body}
                </p>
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
              <div className="font-semibold text-ink">Principal place of office</div>
              <div className="tabular-nums">
                <p>{fund.addressLines.join(", ")}.</p>
                <p className="mt-1">
                  Phone:{" "}
                  <a
                    href={`tel:${fund.phone.replace(/[\s-]+/g, "")}`}
                    className="font-medium text-ink hover:underline"
                  >
                    {fund.phone}
                  </a>
                </p>
              </div>
            </div>

            <div className="grid gap-2 py-6 text-sm leading-relaxed text-ink-soft sm:grid-cols-[220px_1fr] sm:gap-8">
              <div className="font-semibold text-ink">SEBI registration</div>
              <p className="sm:text-justify">
                Aionion Multi Strategy Fund is registered with the Securities and Exchange Board of
                India as a Category II Alternative Investment Fund [SEBI Registration No.:{" "}
                {fund.sebiRegNo}]. SEBI registration is an authorisation for the fund to operate
                under the AIF Regulations. It does not provide any guaranteed return.
              </p>
            </div>

            <div className="grid gap-2 py-6 text-sm leading-relaxed text-ink-soft sm:grid-cols-[220px_1fr] sm:gap-8">
              <div className="font-semibold text-ink">Sector and investment risks</div>
              <div className="sm:text-justify">
                <p>
                  Investments in alternative investment funds are subject to market, credit,
                  liquidity, concentration, regulatory and tax risks. No return, income or capital
                  protection is assured or guaranteed. Key risks include:
                </p>
                <ul className="mt-3 list-disc space-y-1.5 pl-5">
                  {keyRisks.map((risk) => (
                    <li key={risk.label}>
                      <strong className="font-medium text-ink">{risk.label}:</strong> {risk.detail}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid gap-2 py-6 text-sm leading-relaxed text-ink-soft sm:grid-cols-[220px_1fr] sm:gap-8">
              <div className="font-semibold text-ink">Private placement and eligibility</div>
              <p className="sm:text-justify">
                Units are offered only by private placement to eligible investors, through the PPM
                and related documents. This website is for general information only. It is not an
                offer, invitation, solicitation or recommendation to subscribe to units of any fund
                or scheme.
              </p>
            </div>

            <div className="grid gap-2 py-6 text-sm leading-relaxed text-ink-soft sm:grid-cols-[220px_1fr] sm:gap-8">
              <div className="font-semibold text-ink">Read the documents</div>
              <p className="sm:text-justify">
                Prospective investors must read the PPM, the Contribution Agreement and all scheme
                documents, and consult their own legal, tax and financial advisers. If this website
                differs from the PPM, the PPM prevails.
              </p>
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
