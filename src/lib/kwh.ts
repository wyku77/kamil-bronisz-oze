/**
 * Odczytuje roczne zużycie prądu wpisane przez klienta. Rozumie „5000", „5 000", „5.000", „5,000", „5000 kWh"
 * i „4500,5". Kropka lub przecinek przed dokładnie trzema cyframi to zapis tysięcy, w innym miejscu — ułamek.
 */
export type KwhCheck = { ok: true; /** 0 = pole puste */ value: number } | { ok: false; error: string }

const MIN = 300
const MAX = 200_000

export function parseKwh(raw: string): KwhCheck {
  const text = raw.replace(/kwh/i, '').replace(/[\s\u00a0\u202f]/g, '')
  if (!text) return { ok: true, value: 0 }

  const number = /^\d{1,3}([.,]\d{3})+$/.test(text)
    ? Number(text.replace(/[.,]/g, ''))
    : /^\d+([.,]\d+)?$/.test(text)
      ? Math.round(Number(text.replace(',', '.')))
      : NaN

  if (!(number >= MIN && number <= MAX))
    return {
      ok: false,
      error: 'Wpisz roczne zużycie od 300 do 200 000 kWh, np. 5000. Nie znasz go? Zostaw to pole puste.',
    }
  return { ok: true, value: number }
}
