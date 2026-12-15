// Product and order amounts are integer minor units, including values below LKR 100.
export function toMinorUnits(amount: number): number {
  return Number.isFinite(amount) ? Math.round(amount * 100) : 0;
}

export function fromMinorUnits(amount: number): number {
  return Number.isFinite(amount) ? amount / 100 : 0;
}

export function formatCurrency(
  amount: number,
  currency: string = 'LKR',
  isMinorUnits: boolean = true
): string {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return 'LKR 0.00';
  }

  const majorAmount = isMinorUnits ? fromMinorUnits(amount) : Number(amount);

  try {
    return `${currency || 'LKR'} ${majorAmount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  } catch {
    return `${currency || 'LKR'} ${majorAmount.toFixed(2)}`;
  }
}
