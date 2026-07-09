import type { Metadata } from "next";
import { Section, Microlabel } from "@/components/ui/primitives";
import { fund, aboutContent } from "@/content/site";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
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
  );
}
