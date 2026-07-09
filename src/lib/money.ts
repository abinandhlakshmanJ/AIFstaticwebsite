// All monetary amounts are stored as integer paise to avoid float errors.
// ₹1 = 100 paise. ₹1 crore = 10,000,000 rupees = 1,000,000,000 paise.

export const MIN_COMMITMENT_PAISE = 100_00_00_000n; // ₹1,00,00,000 (1 crore)
export const ONBOARDING_FEE_PAISE = 2_00_000_00n; // ₹2,00,000 (2 lakh)

export function rupeesToPaise(rupees: number): bigint {
  return BigInt(Math.round(rupees * 100));
}

export function paiseToRupees(paise: bigint): number {
  return Number(paise) / 100;
}

// Indian-format currency string, e.g. ₹1,00,00,000.
export function formatINR(paise: bigint): string {
  const rupees = paiseToRupees(paise);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: rupees % 1 === 0 ? 0 : 2,
  }).format(rupees);
}

export function meetsMinimumCommitment(amountPaise: bigint): boolean {
  return amountPaise >= MIN_COMMITMENT_PAISE;
}
