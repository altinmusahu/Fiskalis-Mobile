/**
 * Dates are shown and typed the Swiss way (DD.MM.YYYY) and sent to the API as
 * ISO (YYYY-MM-DD). The API accepts years 1900–2099.
 */

const MIN_YEAR = 1900;
const MAX_YEAR = 2099;

/** Formats digits as the user types: "1204199" → "12.04.199". */
export function formatSwissDateInput(input: string) {
  const digits = input.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)].filter(Boolean).join('.');
}

/** "12.04.1990" → "1990-04-12", or null when it is not a real date in range. */
export function swissToIso(value: string): string | null {
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value.trim());
  if (!match) return null;
  const [, dd, mm, yyyy] = match;
  const day = Number(dd);
  const month = Number(mm);
  const year = Number(yyyy);
  if (year < MIN_YEAR || year > MAX_YEAR) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return null;
  }
  return `${yyyy}-${mm}-${dd}`;
}

/** "1990-04-12" → "12.04.1990". Returns the input unchanged if it is not ISO. */
export function isoToSwiss(iso: string | null | undefined): string {
  if (!iso) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return match ? `${match[3]}.${match[2]}.${match[1]}` : iso;
}
