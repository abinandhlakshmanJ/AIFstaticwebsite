import { Container, Section, Microlabel, Button } from "@/components/ui/primitives";
import { HeroStagger, HeroItem, Reveal, StaggerGrid, StaggerItem } from "@/components/ui/motion";
import { fund, aboutContent } from "@/content/site";

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <div className="relative overflow-hidden bg-ink text-paper">
        <div
          className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full opacity-20 blur-3xl"
          style={{ background: "radial-gradient(circle, var(--gold) 0%, transparent 70%)" }}
        />
        <Container className="relative py-28 sm:py-36">
          <HeroStagger className="max-w-3xl">
            <HeroItem className="mb-6 flex items-center gap-4">
              <span className="hairline" />
              <span className="microlabel text-gold-soft">{fund.category}</span>
            </HeroItem>
            <HeroItem>
              <h1 className="text-balance font-display text-5xl font-normal leading-[1.05] tracking-tight sm:text-6xl">
                Patient capital,{" "}
                <span className="italic text-gold-soft">multiplied</span> across strategies.
              </h1>
            </HeroItem>
            <HeroItem>
              <p className="mt-8 max-w-2xl text-lg leading-relaxed text-paper/75">
                {fund.tagline} Onboard digitally, complete KYC securely, sign your
                Contribution Agreement, and follow your portfolio — all in one place.
              </p>
            </HeroItem>
            <HeroItem>
              <div className="mt-10 flex flex-wrap gap-4">
                <Button href="/onboarding" variant="gold">Apply to Invest</Button>
                <Button href="/about" variant="outline" className="border-paper/30 text-paper hover:bg-paper hover:text-ink">
                  Discover the fund
                </Button>
              </div>
              <p className="mt-10 text-sm text-paper/55 tabular-nums">
                Minimum commitment {fund.minCommitmentLabel}
                <span className="mx-3 text-paper/25">·</span>
                One-time onboarding fee {fund.onboardingFeeLabel}
              </p>
            </HeroItem>
          </HeroStagger>
        </Container>
      </div>

      {/* Philosophy / pillars */}
      <Section>
        <div className="grid w-full gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <Microlabel>Our philosophy</Microlabel>
            <h2 className="text-balance font-display text-4xl font-normal leading-tight text-ink">
              Institutional discipline, made personal.
            </h2>
          </Reveal>
          <StaggerGrid className="space-y-8">
            {aboutContent.pillars.map((p, i) => (
              <StaggerItem key={p.title} className="group flex gap-6 border-t border-stone-200/90 pt-6">
                <span className="font-mono text-sm tabular-nums text-gold transition-colors duration-200 group-hover:text-ink">
                  0{i + 1}
                </span>
                <div>
                  <h3 className="font-display text-xl text-ink">{p.title}</h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{p.body}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </Section>

      {/* Process */}
      <Section tone="paper-2">
        <Reveal>
          <Microlabel>How onboarding works</Microlabel>
          <h2 className="max-w-2xl text-balance font-display text-4xl font-normal leading-tight text-ink">
            Four considered steps, from interest to invested.
          </h2>
        </Reveal>
        <StaggerGrid className="mt-14 grid w-full gap-px overflow-hidden rounded-2xl border border-stone-200/90 bg-stone-200/80 shadow-[0_2px_20px_-4px_rgba(19,32,59,0.04)] sm:grid-cols-2 lg:grid-cols-4">
          {[
            { n: "01", t: "Apply & verify", d: "Enter your details and verify your email and phone." },
            { n: "02", t: "KYC & selfie", d: "Submit PAN, Aadhaar and ITR with a live selfie — securely, here only." },
            { n: "03", t: "Pay & sign", d: "Pay the onboarding fee and digitally sign your Contribution Agreement." },
            { n: "04", t: "Track", d: "Follow units, valuation and recommendations on your dashboard." },
          ].map((s) => (
            <StaggerItem
              key={s.n}
              className="group relative bg-paper p-7 transition-colors duration-300 hover:bg-white/80"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-gold via-gold-soft to-gold transition-transform duration-300 group-hover:scale-x-100"
              />
              <div className="font-mono text-sm tabular-nums text-gold transition-colors duration-300 group-hover:text-ink">
                {s.n}
              </div>
              <div className="mt-3 font-display text-xl text-ink">{s.t}</div>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.d}</p>
            </StaggerItem>
          ))}
        </StaggerGrid>
        <Reveal delay={0.1} className="mt-12">
          <Button href="/onboarding">Begin your application</Button>
        </Reveal>
      </Section>
    </>
  );
}
