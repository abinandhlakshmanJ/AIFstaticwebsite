import type { Metadata } from "next";
import { Section, Microlabel, Badge } from "@/components/ui/primitives";
import { HeroStagger, HeroItem, StaggerGrid, StaggerItem } from "@/components/ui/motion";
import { portfolioFallback } from "@/content/site";
import { prisma } from "@/lib/db/client";

export const metadata: Metadata = { title: "Portfolio" };

// Public showcase. Reads live PortfolioCompany rows (isPublic) from the DB, and
// falls back to seeded content if none exist yet.
export default async function PortfolioPage() {
  const dbCompanies = await prisma.portfolioCompany
    .findMany({ where: { isPublic: true }, orderBy: { sortOrder: "asc" } })
    .catch(() => []);

  const companies =
    dbCompanies.length > 0
      ? dbCompanies.map((c) => ({
          name: c.name,
          sector: c.sector ?? "",
          description: c.description ?? "",
          isListed: c.isListed,
        }))
      : portfolioFallback.map((c) => ({ ...c, isListed: false }));

  return (
    <Section>
      <HeroStagger>
        <HeroItem>
          <Microlabel>Portfolio</Microlabel>
        </HeroItem>
        <HeroItem>
          <h1 className="max-w-3xl text-balance font-display text-5xl font-normal leading-[1.08] tracking-tight text-ink">
            Invested companies.
          </h1>
        </HeroItem>
        <HeroItem>
          <p className="mt-8 max-w-3xl text-xl font-light leading-relaxed text-ink-soft">
            A representative view of companies in the fund. Detailed, investor-specific
            allocations are available on your dashboard after onboarding.
          </p>
        </HeroItem>
      </HeroStagger>

      <StaggerGrid className="mt-16 grid w-full gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {companies.map((c) => (
          <StaggerItem key={c.name}>
            <article className="h-full rounded-2xl border border-stone-200/90 bg-paper/80 p-7 shadow-[0_2px_20px_-4px_rgba(19,32,59,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-stone-300/90 hover:bg-white/80 hover:shadow-[0_14px_36px_-14px_rgba(19,32,59,0.12)]">
              <div className="flex items-center justify-between">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-paper-2 font-display text-lg text-ink">
                  {c.name.slice(0, 1)}
                </div>
                <Badge tone={c.isListed ? "gold" : "neutral"}>
                  {c.isListed ? "Listed" : "Unlisted"}
                </Badge>
              </div>
              <h2 className="mt-5 font-display text-2xl text-ink">{c.name}</h2>
              <div className="mt-1 text-sm font-medium uppercase tracking-wide text-gold">{c.sector}</div>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{c.description}</p>
            </article>
          </StaggerItem>
        ))}
      </StaggerGrid>
    </Section>
  );
}
