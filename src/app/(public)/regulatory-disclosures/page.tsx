import type { Metadata } from "next";
import { Section, Microlabel } from "@/components/ui/primitives";
import { HeroStagger, HeroItem, Reveal } from "@/components/ui/motion";
import {
  complianceOfficer,
  fund,
  managedSchemes,
  regulatoryDocuments,
} from "@/content/site";

export const metadata: Metadata = { title: "Regulatory Disclosures" };

export default function RegulatoryDisclosuresPage() {
  return (
    <Section>
      <HeroStagger>
        <HeroItem>
          <Microlabel>Regulatory Disclosures</Microlabel>
        </HeroItem>
        <HeroItem>
          <h1 className="max-w-3xl text-balance font-display text-4xl font-normal leading-[1.08] tracking-tight text-ink sm:text-5xl">
            Policies, Circulars &amp; Statutory Documents.
          </h1>
        </HeroItem>
        <HeroItem>
          <p className="mt-6 text-lg font-light leading-relaxed text-ink-soft">
            Regulatory policies, SEBI circulars, scheme registration details, and grievance
            redressal information for {fund.name} ({fund.managerName}).
          </p>
        </HeroItem>
      </HeroStagger>

      {/* Documents */}
      <Reveal className="mt-12">
        <div className="overflow-hidden rounded-2xl border border-stone-200/90 bg-paper/90 shadow-[0_2px_20px_-4px_rgba(19,32,59,0.04)]">
          <div className="divide-y divide-stone-200/80">
            {regulatoryDocuments.map((doc) => (
              <div
                key={doc.title}
                className="flex flex-col gap-3 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--gold-text)]">
                    {doc.category}
                  </div>
                  <div className="mt-1 text-sm font-medium text-ink">{doc.title}</div>
                  {doc.updatedAt && (
                    <div className="mt-0.5 text-xs text-muted">Updated: {doc.updatedAt}</div>
                  )}
                </div>

                {doc.file ? (
                  <a
                    href={doc.file}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-2 rounded-full border border-ink/20 bg-paper-2 px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-gold hover:bg-gold/10"
                  >
                    Download PDF
                  </a>
                ) : (
                  <span className="inline-flex shrink-0 items-center rounded-full border border-stone-200/90 bg-paper-2/70 px-3.5 py-1.5 text-xs font-medium text-muted">
                    PDF pending upload
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Managed Schemes & SEBI Registration */}
      <Reveal className="mt-16">
        <Microlabel>{fund.managerName}</Microlabel>
        <h2 className="font-display text-3xl font-normal text-ink">
          Registered AIF &amp; Scheme Details
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          <strong className="font-medium text-ink">Principal Place of Office:</strong>{" "}
          {fund.addressLines.join(", ")}.
        </p>

        <div
          tabIndex={0}
          role="region"
          aria-label="Registered AIF and scheme details"
          className="mt-6 overflow-x-auto rounded-2xl border border-stone-200/90 bg-paper/90 shadow-[0_2px_20px_-4px_rgba(19,32,59,0.04)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200/90 bg-paper-2/70 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--gold-text)]">
                <th className="px-5 py-4">Investment Manager</th>
                <th className="px-5 py-4">SEBI Registered AIF</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">SEBI Reg. No.</th>
                <th className="px-5 py-4">Name of Scheme</th>
                <th className="px-5 py-4">Open/Close</th>
                <th className="px-5 py-4">Key Investment Team</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/80">
              {managedSchemes.map((s) => (
                <tr key={s.sebiRegNo} className="align-top transition-colors hover:bg-white/70">
                  <td className="px-5 py-4 font-medium text-ink">{s.investmentManager}</td>
                  <td className="px-5 py-4 text-ink-soft">{s.aifName}</td>
                  <td className="px-5 py-4 text-ink-soft">{s.category}</td>
                  <td className="px-5 py-4 font-mono text-xs text-ink tabular-nums">
                    {s.sebiRegNo}
                  </td>
                  <td className="px-5 py-4 text-ink-soft">{s.schemeName}</td>
                  <td className="px-5 py-4 text-ink-soft">{s.structure}</td>
                  <td className="px-5 py-4 text-ink-soft">
                    <ul className="space-y-1">
                      {s.keyTeam.map((member) => (
                        <li key={member}>{member}</li>
                      ))}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Reveal>

      {/* Grievance Redressal & SCORES */}
      <Reveal className="mt-16 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-stone-200/90 bg-paper/80 p-7 shadow-[0_2px_20px_-4px_rgba(19,32,59,0.04)] sm:p-8">
          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--gold-text)]">
            Contacts for Investor Grievance
          </div>
          <dl className="mt-5 space-y-4 text-sm text-ink-soft">
            <div className="border-t border-stone-200/80 pt-3">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--gold-text)]">
                Investor Relations &amp; Support
              </dt>
              <dd className="mt-1">
                Email:{" "}
                <a
                  href={`mailto:${fund.supportEmail}`}
                  className="font-medium text-ink hover:underline"
                >
                  {fund.supportEmail}
                </a>
              </dd>
            </div>
            <div className="border-t border-stone-200/80 pt-3">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--gold-text)]">
                Compliance Officer &amp; Grievance Redressal Officer
              </dt>
              <dd className="mt-1 space-y-1">
                <p className="font-medium text-ink">{complianceOfficer.name}</p>
                <p>
                  Email:{" "}
                  <a
                    href={`mailto:${complianceOfficer.email}`}
                    className="font-medium text-ink hover:underline"
                  >
                    {complianceOfficer.email}
                  </a>
                </p>
                <p className="tabular-nums">
                  Mobile:{" "}
                  <a
                    href={`tel:${complianceOfficer.mobile.replace(/[\s-]+/g, "")}`}
                    className="font-medium text-ink hover:underline"
                  >
                    {complianceOfficer.mobile}
                  </a>
                </p>
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-stone-200/90 bg-paper/80 p-7 shadow-[0_2px_20px_-4px_rgba(19,32,59,0.04)] sm:p-8">
          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--gold-text)]">
            Filing Complaints on SCORES
          </div>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft">
            If you are not satisfied with the resolution provided, you can lodge your complaint
            online through SEBI SCORES:
          </p>
          <ul className="mt-4 space-y-2 text-sm text-ink-soft">
            <li>
              Website:{" "}
              <a
                href="https://scores.sebi.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-ink underline decoration-gold/60 underline-offset-2 hover:text-gold"
              >
                https://scores.sebi.gov.in/
              </a>
            </li>
          </ul>
        </div>
      </Reveal>

      {/* ODR Portal */}
      <Reveal className="mt-6 rounded-2xl border border-paper/10 bg-ink p-8 text-paper shadow-[0_24px_60px_-24px_rgba(20,34,59,0.45)] sm:p-10">
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-soft">
          Online Dispute Resolution Mechanism
        </div>
        <p className="mt-4 text-sm leading-relaxed text-paper/85">
          The ODR Portal can be accessed if you are unsatisfied with the response. Your attention
          is drawn to the SEBI master circular no.{" "}
          <span className="font-mono text-xs text-paper">
            SEBI/HO/OIAE/OIAE_IAD-3/P/CIR/2023/195
          </span>{" "}
          dated December 28, 2023, on &ldquo;Online Resolution of Disputes in the Indian Securities
          Market.&rdquo; A common Online Dispute Resolution Portal (&ldquo;ODR Portal&rdquo;),
          which harnesses conciliation and online arbitration for resolution of disputes arising in
          the Indian securities market, has been established.
        </p>
        <a
          href="https://smartodr.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center rounded-full border border-gold-soft/50 bg-gold-soft/10 px-5 py-2.5 text-xs font-semibold text-gold-soft transition-colors hover:bg-gold-soft/20"
        >
          Access SMART ODR Portal (https://smartodr.in/)
        </a>
      </Reveal>
    </Section>
  );
}
