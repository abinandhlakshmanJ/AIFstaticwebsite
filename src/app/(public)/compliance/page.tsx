import type { Metadata } from "next";
import { Section, Microlabel } from "@/components/ui/primitives";
import { HeroStagger, HeroItem, Reveal, StaggerGrid, StaggerItem } from "@/components/ui/motion";
import {
  complianceOfficer,
  complianceEntities,
  type ComplianceDetail,
} from "@/content/site";

export const metadata: Metadata = { title: "Compliance" };

function DetailField({
  label,
  value,
  href,
  tabular = false,
}: {
  label: string;
  value: string;
  href?: string;
  tabular?: boolean;
}) {
  return (
    <div className="border-t border-stone-200/80 pt-3">
      <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
        {label}
      </dt>
      <dd
        className={`mt-1 text-sm leading-relaxed text-ink-soft ${
          tabular ? "tabular-nums" : ""
        }`}
      >
        {href ? (
          <a href={href} className="transition-colors hover:text-ink hover:underline">
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

function EntityCard({ entity }: { entity: ComplianceDetail }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-stone-200/90 bg-paper/80 p-7 shadow-[0_2px_20px_-4px_rgba(19,32,59,0.04)] transition-all duration-300 hover:border-stone-300/90 hover:bg-white/80 sm:p-8">
      <div className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
        {entity.role}
      </div>
      <h2 className="mt-2 font-display text-2xl font-normal text-ink">
        {entity.name}
      </h2>

      <dl className="mt-5 space-y-3">
        {entity.communicationAddress && (
          <DetailField
            label={
              entity.role === "Investment Manager & Sponsors"
                ? "Principal Place of Address"
                : "Communication Address"
            }
            value={entity.communicationAddress}
          />
        )}
        {entity.address && (
          <DetailField label="Communication Address" value={entity.address} />
        )}
        {entity.tel && (
          <DetailField
            label="Tel"
            value={entity.tel}
            href={`tel:${entity.tel.replace(/[\s-]+/g, "")}`}
            tabular
          />
        )}
        {entity.email && (
          <DetailField
            label="Email"
            value={entity.email}
            href={`mailto:${entity.email}`}
          />
        )}
      </dl>
    </article>
  );
}

export default function CompliancePage() {
  return (
    <Section>
      <HeroStagger>
        <HeroItem>
          <Microlabel>Compliance</Microlabel>
        </HeroItem>
        <HeroItem>
          <h1 className="max-w-3xl text-balance font-display text-4xl font-normal leading-[1.08] tracking-tight text-ink sm:text-5xl">
            Statutory &amp; Intermediary Disclosures.
          </h1>
        </HeroItem>
        <HeroItem>
          <p className="mt-6 text-lg font-light leading-relaxed text-ink-soft sm:text-justify">
            Details of the Compliance Officer, Sponsor, Investment Manager, Trustee, and
            appointed fund intermediaries for Aionion Multi Strategy Fund.
          </p>
        </HeroItem>
      </HeroStagger>

      {/* Compliance Officer */}
      <Reveal className="mt-12 rounded-2xl border border-paper/10 bg-ink p-8 text-paper shadow-[0_24px_60px_-24px_rgba(20,34,59,0.45)] sm:p-10">
        <Microlabel>Compliance Officer</Microlabel>
        <div className="mt-2 grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-soft">
              Name of Compliance Officer
            </div>
            <h2 className="mt-2 font-display text-3xl font-normal text-paper">
              {complianceOfficer.name}
            </h2>
          </div>

          <dl className="grid gap-5 sm:grid-cols-2">
            <div className="border-t border-paper/15 pt-3 sm:col-span-2">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-soft">
                Principal Place of Address
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-paper/85">
                {complianceOfficer.communicationAddress}
              </dd>
            </div>
            <div className="border-t border-paper/15 pt-3">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-soft">
                Compliance Officer Mobile No.
              </dt>
              <dd className="mt-1.5 text-sm tabular-nums text-paper/90">
                <a
                  href={`tel:${complianceOfficer.mobile.replace(/[\s-]+/g, "")}`}
                  className="hover:text-gold-soft"
                >
                  {complianceOfficer.mobile}
                </a>
              </dd>
            </div>
            <div className="border-t border-paper/15 pt-3">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-soft">
                Email
              </dt>
              <dd className="mt-1.5 text-sm text-paper/90">
                <a
                  href={`mailto:${complianceOfficer.email}`}
                  className="hover:text-gold-soft"
                >
                  {complianceOfficer.email}
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </Reveal>

      {/* Fund Intermediaries & Advisors */}
      <StaggerGrid className="mt-10 grid w-full gap-6 md:grid-cols-2">
        {complianceEntities.map((entity) => (
          <StaggerItem key={entity.role}>
            <EntityCard entity={entity} />
          </StaggerItem>
        ))}
      </StaggerGrid>
    </Section>
  );
}
