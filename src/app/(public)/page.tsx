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
        <Container className="relative py-12 sm:py-16">
          <HeroStagger className="max-w-3xl">
            <HeroItem className="mb-6 flex items-center gap-4">
              <span className="hairline" />
              <span className="microlabel text-gold-soft">{fund.category}</span>
            </HeroItem>
            <HeroItem>
              <h1 className="text-balance font-display text-5xl font-normal leading-[1.05] tracking-tight sm:text-6xl">
                Think broader.{" "}
                <span className="italic text-gold-soft">Invest smarter.</span>
              </h1>
            </HeroItem>
            <HeroItem>
              <p className="mt-8 text-lg leading-relaxed text-paper/75 sm:text-justify">
                A SEBI-registered Category II Alternative Investment Fund that combines
                credit, financing and listed-equity investments in Indian markets. Each
                decision starts with research into the business, the borrower and the risk.
              </p>
            </HeroItem>
            <HeroItem>
              <div className="mt-10 flex flex-wrap gap-4">
                <Button href="/about#about-the-fund" variant="gold">
                  Discover the fund
                </Button>
                <Button
                  href="/contact#pitch-to-us"
                  variant="ghost"
                  className="border border-paper/35 bg-paper/5 px-6 py-3 text-paper backdrop-blur-sm transition-all duration-200 hover:border-gold-soft hover:bg-gold-soft/15 hover:text-gold-soft"
                >
                  Pitch to us
                </Button>
              </div>
            </HeroItem>
          </HeroStagger>
        </Container>
      </div>

      {/* Philosophy / pillars */}
      <Section>
        <div className="grid w-full gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <Microlabel>Our Investment Philosophy</Microlabel>
            <h2 className="text-balance font-display text-4xl font-normal leading-tight text-ink">
              {aboutContent.philosophyHeading}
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
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-muted sm:text-justify">{p.body}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </Section>
    </>
  );
}
