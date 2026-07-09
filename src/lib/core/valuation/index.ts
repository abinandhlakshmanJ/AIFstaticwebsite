// Fund valuation helpers — pure functions.
//
// Quarterly valuation of unlisted holdings rolls up per-instrument values into
// a fund NAV per unit.

export type InstrumentValue = {
  companyId: string;
  valuePaise: bigint;
  approved: boolean;
};

// Sum of approved instrument valuations = fund AUM (paise).
export function fundAumPaise(values: InstrumentValue[]): bigint {
  return values
    .filter((v) => v.approved)
    .reduce((sum, v) => sum + v.valuePaise, 0n);
}

// NAV per unit = total fund value / total units outstanding.
// Returns paise-per-unit rounded to 4 dp (expressed in paise as a Decimal-safe number).
export function navPerUnitPaise(
  aumPaise: bigint,
  totalUnitsOutstanding: number,
): number {
  if (totalUnitsOutstanding <= 0) return 0;
  const nav = Number(aumPaise) / totalUnitsOutstanding;
  return Math.round(nav * 10_000) / 10_000;
}

// Derive the quarter label (e.g. "2026-Q2") for a given date.
export function quarterLabel(date: Date): string {
  const q = Math.floor(date.getMonth() / 3) + 1;
  return `${date.getFullYear()}-Q${q}`;
}
