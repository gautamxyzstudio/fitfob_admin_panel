export interface MonthlyPayoutPoint {
  month: string;
  fullLabel: string;
  amount: number;
}

export const formatShortINR = (
  amount: number,
  currency: string = "INR",
): string => {
  const symbol = currency === "INR" ? "₹" : `${currency} `;
  if (amount >= 10000000) {
    const cr = amount / 10000000;
    return `${symbol}${Number.isInteger(cr) ? cr : cr.toFixed(1)}Cr`;
  }
  if (amount >= 100000) {
    const l = amount / 100000;
    return `${symbol}${Number.isInteger(l) ? l : l.toFixed(1)}L`;
  }
  if (amount >= 1000) {
    const k = amount / 1000;
    return `${symbol}${Number.isInteger(k) ? k : k.toFixed(1)}K`;
  }
  return `${symbol}${amount.toLocaleString("en-IN")}`;
};

export const formatINR = (
  amount: number,
  currency: string = "INR",
): string => {
  const symbol = currency === "INR" ? "₹" : `${currency} `;
  return `${symbol}${amount.toLocaleString("en-IN")}`;
};
