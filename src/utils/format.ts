import { CurrencyCode } from '@/types/finance';

const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  TRY: '₺',
  USD: '$',
  EUR: '€',
};

export function formatCurrency(
  amount: number,
  currency: CurrencyCode = 'TRY'
): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const sign = safe < 0 ? '-' : '';
  const abs = Math.round(Math.abs(safe));
  const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}${CURRENCY_SYMBOLS[currency]}${formatted}`;
}

export function formatPercent(ratio: number): string {
  const safe = Number.isFinite(ratio) ? ratio : 0;
  return `%${Math.round(safe * 100)}`;
}

export function parseAmountInput(raw: string): number {
  const cleaned = raw
    .trim()
    .replace(/\s+/g, '')
    .replace(/\./g, '')
    .replace(',', '.');
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export function createId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
