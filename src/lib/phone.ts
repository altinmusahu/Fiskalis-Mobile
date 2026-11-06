export type CountryCode = 'CH' | 'FR' | 'DE' | 'IT' | 'AT' | 'LI';

export const COUNTRIES: { code: CountryCode; dial: string; flag: string }[] = [
  { code: 'CH', dial: '+41', flag: '🇨🇭' },
  { code: 'FR', dial: '+33', flag: '🇫🇷' },
  { code: 'DE', dial: '+49', flag: '🇩🇪' },
  { code: 'IT', dial: '+39', flag: '🇮🇹' },
  { code: 'AT', dial: '+43', flag: '🇦🇹' },
  { code: 'LI', dial: '+423', flag: '🇱🇮' },
];

/** Digits only, without the national trunk "0" people often type (079… → 79…). */
export function nationalDigits(input: string) {
  return input.replace(/\D/g, '').replace(/^0+/, '').slice(0, 12);
}

/** Swiss: "79 123 45 67". Others: groups of 3. */
export function formatNational(digits: string, country: CountryCode) {
  if (country === 'CH') {
    return [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7, 9)]
      .filter(Boolean)
      .join(' ');
  }
  return digits.replace(/(\d{3})(?=\d)/g, '$1 ');
}

export function isValidNational(digits: string, country: CountryCode) {
  if (country === 'CH') return /^7[5-9]\d{7}$/.test(digits);
  return digits.length >= 6 && digits.length <= 12;
}
