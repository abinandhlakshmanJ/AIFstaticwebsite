import type { Metadata } from "next";
import Image from "next/image";
import { Section, Microlabel } from "@/components/ui/primitives";
import { HeroStagger, HeroItem, Reveal, StaggerGrid, StaggerItem } from "@/components/ui/motion";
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

      <StaggerGrid className="mt-16 grid w-full items-stretch gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {team.map((m) => (
          <StaggerItem key={m.name} className="h-full">
            <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-paper/80 shadow-[0_2px_20px_-4px_rgba(19,32,59,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-stone-300/90 hover:bg-white/90 hover:shadow-[0_14px_36px_-14px_rgba(19,32,59,0.12)]">
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-paper-2">
                {m.photo ? (
                  <Image
                    src={m.photo}
                    alt={m.name}
                    fill
                    quality={90}
                    sizes="(min-width: 1024px) 50vw, (min-width: 640px) 75vw, 100vw"
                    className={`object-cover object-top transition-transform duration-500 ${m.photoClassName ?? "group-hover:scale-[1.03]"}`}
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center bg-gradient-to-b from-ink/95 to-ink font-display text-4xl tracking-wide text-gold-soft">
                    {initials(m.name)}
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col border-t border-stone-200/90 p-5 sm:p-6">
                <h2 className="font-display text-xl leading-snug text-ink">{m.name}</h2>
                <div className="mt-1 text-xs font-semibold uppercase tracking-wide text-[var(--gold-text)]">
                  {m.role}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {m.bio}
                </p>
              </div>
            </article>
          </StaggerItem>
        ))}
      </StaggerGrid>

      <Reveal className="mt-12 rounded-2xl border border-gold/30 bg-paper-2/70 p-6 text-center text-sm font-medium text-ink sm:text-base">
        Both Investment Managers have committed their own capital to the Scheme as Sponsors.
      </Reveal>
    </Section>
  );
}
