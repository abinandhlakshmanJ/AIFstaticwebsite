import type { Metadata } from "next";
import { Section, Microlabel } from "@/components/ui/primitives";
import { HeroStagger, HeroItem, StaggerGrid, StaggerItem } from "@/components/ui/motion";
import { team } from "@/content/site";

export const metadata: Metadata = { title: "Investment Team" };

function initials(name: string) {
  return name
    .replace(/^(Mr\.|Ms\.|Mrs\.|Dr\.|CA)\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function TeamPage() {
  return (
    <Section>
      <HeroStagger>
        <HeroItem>
          <Microlabel>Investment Team</Microlabel>
        </HeroItem>
        <HeroItem>
          <h1 className="max-w-3xl text-balance font-display text-5xl font-normal leading-[1.08] tracking-tight text-ink">
            The people behind the fund.
          </h1>
        </HeroItem>
        <HeroItem>
          <p className="mt-8 text-xl font-light leading-relaxed text-ink-soft">
            A senior team spanning investments, risk, valuation and investor experience —
            accountable end to end.
          </p>
        </HeroItem>
      </HeroStagger>

      <StaggerGrid className="mt-16 grid w-full gap-8 sm:grid-cols-2">
        {team.map((m) => (
          <StaggerItem key={m.name}>
            <article className="group flex h-full gap-6 rounded-2xl border border-stone-200/90 bg-paper/80 p-8 shadow-[0_2px_20px_-4px_rgba(19,32,59,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-stone-300/90 hover:bg-white/80 hover:shadow-[0_14px_36px_-14px_rgba(19,32,59,0.12)]">
              <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-ink font-display text-lg text-gold-soft transition-transform duration-300 group-hover:scale-105">
                {initials(m.name)}
              </div>
              <div>
                <h2 className="font-display text-2xl text-ink">{m.name}</h2>
                <div className="mt-1 text-sm font-medium uppercase tracking-wide text-gold">{m.role}</div>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-muted sm:text-justify">{m.bio}</p>
              </div>
            </article>
          </StaggerItem>
        ))}
      </StaggerGrid>
    </Section>
  );
}
