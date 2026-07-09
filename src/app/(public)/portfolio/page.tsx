import type { Metadata } from "next";
import { Section, Microlabel, Badge } from "@/components/ui/primitives";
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
      <Microlabel>Portfolio</Microlabel>
      <h1 className="max-w-3xl font-display text-5xl font-normal leading-[1.08] tracking-tight text-ink">
        Invested companies.
      </h1>
      <p className="mt-8 max-w-2xl text-xl font-light leading-relaxed text-ink-soft">
        A representative view of companies in the fund. Detailed, investor-specific
        allocations are available on your dashboard after onboarding.
      </p>

      <div className="mt-16 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {companies.map((c) => (
          <article key={c.name} className="border-t border-line pt-6">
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
        ))}
      </div>
    </Section>
  );
}
