/**
 * Liczby w polskim zapisie. Grupowanie robimy sami: starsze przeglądarki nie dzielą liczb czterocyfrowych
 * („1380" zamiast „1 380"), a tekst w gotowym HTML i w przeglądarce musi być identyczny.
 */
export function formatNumber(value: number, decimals = 0): string {
  const [calosc, ulamek] = Math.abs(value).toFixed(decimals).split('.')
  const minus = value < 0 && Number(Math.abs(value).toFixed(decimals)) !== 0 ? '-' : ''
  return minus + calosc.replace(/\B(?=(\d{3})+$)/g, '\u00a0') + (ulamek ? `,${ulamek}` : '')
}

/** Kwota do tekstu: „4 560 zł", z twardą spacją przed „zł". */
export const formatZl = (value: number): string => `${formatNumber(value)}\u00a0zł`
