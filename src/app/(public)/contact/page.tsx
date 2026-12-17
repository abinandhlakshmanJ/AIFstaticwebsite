import type { Metadata } from "next";
import { Section, Microlabel, Button } from "@/components/ui/primitives";
import { HeroStagger, HeroItem, Reveal, StaggerGrid, StaggerItem } from "@/components/ui/motion";
import { fund } from "@/content/site";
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
                <div className="rounded-xl bg-danger/10 p-3 text-sm text-danger">
                  Please complete all fields with a valid email.
                </div>
              )}
              <div>
                <label className="text-sm font-medium text-ink">Name</label>
                <input name="name" required className={inputClass} />
              </div>
              <div>
                <label className="text-sm font-medium text-ink">Email</label>
                <input name="email" type="email" required className={inputClass} />
              </div>
              <div>
                <label className="text-sm font-medium text-ink">Message</label>
                <textarea name="message" rows={5} required className={inputClass} />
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
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">{k as string}</div>
              <div className="mt-2 font-display text-lg text-ink">{v as React.ReactNode}</div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>
    </Section>
  );
}
