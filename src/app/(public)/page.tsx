import { Container, Section, Microlabel, Button, Card } from "@/components/ui/primitives";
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
          <div className="max-w-3xl animate-fade-up">
            <div className="mb-6 flex items-center gap-4">
              <span className="hairline" />
              <span className="microlabel text-gold-soft">{fund.category}</span>
            </div>
            <h1 className="font-display text-5xl font-normal leading-[1.05] tracking-tight sm:text-6xl">
              Patient capital,{" "}
              <span className="italic text-gold-soft">multiplied</span> across strategies.
            </h1>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-paper/75">
              {fund.tagline} Onboard digitally, complete KYC securely, sign your
              Contribution Agreement, and follow your portfolio — all in one place.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Button href="/onboarding" variant="gold">Apply to Invest</Button>
              <Button href="/about" variant="outline" className="border-paper/30 text-paper hover:bg-paper hover:text-ink">
                Discover the fund
              </Button>
            </div>
            <p className="mt-10 text-sm text-paper/55">
              Minimum commitment {fund.minCommitmentLabel}
              <span className="mx-3 text-paper/25">·</span>
              One-time onboarding fee {fund.onboardingFeeLabel}
            </p>
          </div>
        </Container>
      </div>

      {/* Philosophy / pillars */}
      <Section>
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <Microlabel>Our philosophy</Microlabel>
            <h2 className="font-display text-4xl font-normal leading-tight text-ink">
              Institutional discipline, made personal.
            </h2>
          </div>
          <div className="space-y-8">
            {aboutContent.pillars.map((p, i) => (
              <div key={p.title} className="flex gap-6 border-t border-line pt-6">
                <span className="font-mono text-sm text-gold">0{i + 1}</span>
                <div>
                  <h3 className="font-display text-xl text-ink">{p.title}</h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{p.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Process */}
      <Section tone="paper-2">
        <Microlabel>How onboarding works</Microlabel>
        <h2 className="max-w-2xl font-display text-4xl font-normal leading-tight text-ink">
          Four considered steps, from interest to invested.
        </h2>
        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {[
            { n: "01", t: "Apply & verify", d: "Enter your details and verify your email and phone." },
            { n: "02", t: "KYC & selfie", d: "Submit PAN, Aadhaar and ITR with a live selfie — securely, here only." },
            { n: "03", t: "Pay & sign", d: "Pay the onboarding fee and digitally sign your Contribution Agreement." },
            { n: "04", t: "Track", d: "Follow units, valuation and recommendations on your dashboard." },
          ].map((s) => (
            <div key={s.n} className="bg-paper p-7">
              <div className="font-mono text-sm text-gold">{s.n}</div>
              <div className="mt-3 font-display text-xl text-ink">{s.t}</div>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-12">
          <Button href="/onboarding">Begin your application</Button>
        </div>
      </Section>
    </>
  );
}
