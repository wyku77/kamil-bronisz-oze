import { useState } from 'react'
import { flushSync } from 'react-dom'

/** Błędy pól: klucz = nazwa pola, wartość = tekst dla klienta. Kolejność wpisywania = kolejność na ekranie. */
export type FieldErrors<K extends string> = Partial<Record<K, string>>

/**
 * Wspólna obsługa błędów w formularzach. Po nieudanej próbie wysłania:
 *  - zaznacza WSZYSTKIE złe pola naraz (wcześniej jeden komunikat na dole, bez wskazania pola),
 *  - przenosi klienta do pierwszego z nich,
 *  - chowa błąd od razu, gdy pole jest już poprawne.
 * Pole ma id „prefiks-nazwa" (np. c-phone), a jego błąd „prefiks-nazwa-blad".
 */
export function useFormErrors<K extends string>(prefix: string, errors: FieldErrors<K>) {
  const [shown, setShown] = useState<K[]>([])
  const error = (key: K): string | undefined => (shown.includes(key) ? errors[key] : undefined)

  /** Sprawdza formularz. Gdy coś jest źle, pokazuje błędy, przewija do pierwszego i zwraca false. */
  const validate = (): boolean => {
    const bad = (Object.keys(errors) as K[]).filter((k) => errors[k])
    // flushSync: opis błędu musi już być na stronie, zanim fokus trafi na pole — czytnik ekranu czyta je razem.
    flushSync(() => setShown(bad))
    if (bad.length) goToField(`${prefix}-${bad[0]}`)
    return bad.length === 0
  }

  return {
    error,
    validate,
    hasErrors: shown.some((k) => errors[k]),
    errorId: (key: K) => `${prefix}-${key}-blad`,
    /** Atrybuty pola: id, oznaczenie błędu i powiązanie z jego opisem. */
    field: (key: K, required = true) => ({
      id: `${prefix}-${key}`,
      'aria-required': required || undefined,
      'aria-invalid': error(key) ? true : undefined,
      'aria-describedby': error(key) ? `${prefix}-${key}-blad` : undefined,
    }),
  }
}

function goToField(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  // Grupa przycisków (np. termin) sama nie przyjmuje fokusu — bierzemy jej pierwszy przycisk.
  const target = el.matches('input, select, textarea') ? el : el.querySelector<HTMLElement>('button, input')
  target?.focus({ preventScroll: true })
  el.scrollIntoView({ block: 'center' })
}

/** Prosty test adresu e-mail: coś@coś.coś, bez spacji w środku. */
export const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v.trim())
