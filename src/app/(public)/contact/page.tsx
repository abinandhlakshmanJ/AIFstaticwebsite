import type { Metadata } from "next";
import { Section, Microlabel } from "@/components/ui/primitives";
import { HeroStagger, HeroItem, Reveal, StaggerGrid, StaggerItem } from "@/components/ui/motion";
import { fund, pitchContent } from "@/content/site";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <Section>
      <HeroStagger>
        <HeroItem>
          <Microlabel>Contact</Microlabel>
        </HeroItem>
        <HeroItem>
          <h1 className="max-w-3xl text-balance font-display text-5xl font-normal leading-[1.08] tracking-tight text-ink">
            Get in touch.
          </h1>
        </HeroItem>
      </HeroStagger>

      <div className="mt-14 grid w-full gap-14 lg:grid-cols-[1.1fr_0.9fr]">
        <Reveal>
          <ContactForm />
        </Reveal>

        <StaggerGrid className="space-y-8">
          {[
            ["Email", <a key="e" href={`mailto:${fund.supportEmail}`} className="transition-colors hover:text-gold">{fund.supportEmail}</a>],
            ["Phone", <span key="p" className="tabular-nums">{fund.phone}</span>],
            ["Corporate Office", <span key="o" className="tabular-nums">{fund.addressLines.map((l) => <span key={l} className="block">{l}</span>)}</span>],
          ].map(([k, v]) => (
            <StaggerItem key={k as string} className="border-t border-stone-200/90 pt-5">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--gold-text)]">{k as string}</div>
              <div className="mt-2 font-display text-lg text-ink">{v as React.ReactNode}</div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>

      {/* Pitch to us */}
      <div id="pitch-to-us" className="mt-20 scroll-mt-28">
        <Reveal className="rounded-2xl border border-paper/10 bg-ink p-8 text-paper shadow-[0_24px_60px_-24px_rgba(20,34,59,0.45)] sm:p-12">
          <Microlabel>Pitch to us</Microlabel>
          <h2 className="max-w-3xl text-balance font-display text-3xl font-normal leading-snug text-paper sm:text-4xl">
            Submit an investment proposal.
          </h2>
          <p className="mt-4 max-w-3xl text-base font-light leading-relaxed text-paper/80 sm:text-justify">
            {pitchContent.intro}
          </p>

          <div className="mt-8 grid gap-8 border-t border-paper/15 pt-8 lg:grid-cols-2">
            <div className="space-y-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-soft">
                  Contact
                </div>
                <div className="mt-1.5 font-display text-lg text-paper">
                  {pitchContent.contactName}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-soft">
                  Email
                </div>
                <a
                  href={`mailto:${pitchContent.email}`}
                  className="mt-1.5 inline-block font-display text-lg text-paper transition-colors hover:text-gold-soft"
                >
                  {pitchContent.email}
                </a>
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-soft">
                Please include
              </div>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-paper/85">
                {pitchContent.checklist.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-8 border-t border-paper/15 pt-6 text-xs leading-relaxed text-paper/65">
            {pitchContent.disclaimer}
          </p>
        </Reveal>
      </div>
    </Section>
  );
}
