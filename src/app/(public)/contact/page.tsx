import type { Metadata } from "next";
import { Section, Microlabel, Button } from "@/components/ui/primitives";
import { HeroStagger, HeroItem, Reveal, StaggerGrid, StaggerItem } from "@/components/ui/motion";
import { fund, pitchContent } from "@/content/site";
import { submitContact } from "./actions";

export const metadata: Metadata = { title: "Contact" };

const inputClass =
  "mt-2 w-full rounded-xl border border-stone-200/90 bg-paper px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-gold focus:bg-white/90";

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const { sent, error } = await searchParams;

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
          {sent ? (
            <div className="rounded-2xl border border-success/30 bg-success/5 p-8 text-sm leading-relaxed text-success shadow-[0_2px_20px_-4px_rgba(19,32,59,0.04)]">
              Thank you — your message has been received. Our investor relations team will
              respond shortly.
            </div>
          ) : (
            <form
              action={submitContact}
              className="space-y-5 rounded-2xl border border-stone-200/90 bg-paper/80 p-8 shadow-[0_2px_20px_-4px_rgba(19,32,59,0.04)]"
            >
              {error && (
                <div role="alert" className="rounded-xl bg-danger/10 p-3 text-sm text-danger">
                  Please complete all fields with a valid email.
                </div>
              )}
              <div>
                <label htmlFor="contact-name" className="text-sm font-medium text-ink">
                  Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="text-sm font-medium text-ink">
                  Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="contact-message" className="text-sm font-medium text-ink">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  className={inputClass}
                />
              </div>
              <Button type="submit">Send message</Button>
            </form>
          )}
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
