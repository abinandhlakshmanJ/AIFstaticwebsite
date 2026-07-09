// Units & NAV math — pure functions. Amounts in paise, NAV in paise-per-unit.
//
// Units are allotted against the capital actually contributed (not the full
// commitment, since commitments are drawn down via capital calls).

// How many units a contribution buys at a given NAV per unit.
// Returns units rounded to 4 decimal places.
export function unitsForContribution(
  contributionPaise: bigint,
  navPerUnitPaise: bigint,
): number {
  if (navPerUnitPaise <= 0n) {
    throw new Error("NAV per unit must be positive");
  }
  const units = Number(contributionPaise) / Number(navPerUnitPaise);
  return Math.round(units * 10_000) / 10_000;
}

// Current valuation (in paise) of a holding at the latest NAV.
export function currentValuationPaise(
  units: number,
  navPerUnitPaise: bigint,
): bigint {
  return BigInt(Math.round(units * Number(navPerUnitPaise)));
}

// Simple absolute + percentage gain/loss vs cost.
export function holdingPerformance(
  units: number,
  navAtAllotmentPaise: bigint,
  currentNavPaise: bigint,
): { costPaise: bigint; valuePaise: bigint; gainPaise: bigint; gainPct: number } {
  const costPaise = BigInt(Math.round(units * Number(navAtAllotmentPaise)));
  const valuePaise = currentValuationPaise(units, currentNavPaise);
  const gainPaise = valuePaise - costPaise;
  const gainPct =
    costPaise > 0n ? (Number(gainPaise) / Number(costPaise)) * 100 : 0;
  return { costPaise, valuePaise, gainPaise, gainPct: Math.round(gainPct * 100) / 100 };
}
