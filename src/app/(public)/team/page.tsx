import type { Metadata } from "next";
import { Section, Microlabel } from "@/components/ui/primitives";
import { team } from "@/content/site";

export const metadata: Metadata = { title: "Investment Team" };

function initials(name: string) {
  return name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

export default function TeamPage() {
  return (
    <Section>
      <Microlabel>Investment Team</Microlabel>
      <h1 className="max-w-3xl font-display text-5xl font-normal leading-[1.08] tracking-tight text-ink">
        The people behind the fund.
      </h1>
      <p className="mt-8 max-w-2xl text-xl font-light leading-relaxed text-ink-soft">
        A senior team spanning investments, risk, valuation and investor experience —
        accountable end to end.
      </p>

      <div className="mt-16 grid gap-x-10 gap-y-12 sm:grid-cols-2">
        {team.map((m) => (
          <article key={m.name} className="group flex gap-6 border-t border-line pt-8">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-ink font-display text-lg text-gold-soft">
              {initials(m.name)}
            </div>
            <div>
              <h2 className="font-display text-2xl text-ink">{m.name}</h2>
              <div className="mt-1 text-sm font-medium uppercase tracking-wide text-gold">{m.role}</div>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{m.bio}</p>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
