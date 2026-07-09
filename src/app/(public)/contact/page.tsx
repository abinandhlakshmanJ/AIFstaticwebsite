import type { Metadata } from "next";
import { Section, Microlabel, Button } from "@/components/ui/primitives";
import { fund } from "@/content/site";
import { submitContact } from "./actions";

export const metadata: Metadata = { title: "Contact" };

const inputClass =
  "mt-2 w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-gold";

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const { sent, error } = await searchParams;

  return (
    <Section>
      <Microlabel>Contact</Microlabel>
      <h1 className="max-w-3xl font-display text-5xl font-normal leading-[1.08] tracking-tight text-ink">
        Get in touch.
      </h1>

      <div className="mt-14 grid gap-14 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          {sent ? (
            <div className="rounded-2xl border border-success/30 bg-success/5 p-6 text-sm leading-relaxed text-success">
              Thank you — your message has been received. Our investor relations team will
              respond shortly.
            </div>
          ) : (
            <form action={submitContact} className="space-y-5">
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
        </div>

        <div className="space-y-8">
          {[
            ["Email", <a key="e" href={`mailto:${fund.email}`} className="hover:text-gold">{fund.email}</a>],
            ["Phone", fund.phone],
            ["Office", <span key="o">{fund.addressLines.map((l) => <span key={l} className="block">{l}</span>)}</span>],
          ].map(([k, v]) => (
            <div key={k as string} className="border-t border-line pt-4">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">{k as string}</div>
              <div className="mt-2 font-display text-lg text-ink">{v as React.ReactNode}</div>
            </div>
          ))}
          <div className="rounded-2xl bg-paper-2 p-6 text-sm leading-relaxed text-muted">
            <strong className="text-ink">Security:</strong> Never share KYC documents over
            email or messaging. Upload them only inside the secure onboarding portal.
          </div>
        </div>
      </div>
    </Section>
  );
}
