import { useEffect, useState } from 'react'
import { CircleAlert } from 'lucide-react'

/** Błąd przy samym polu. `id` łączy go z polem (aria-describedby) — patrz lib/useFormErrors.ts. */
export function FieldError({ id, children }: { id: string; children?: string }) {
  if (!children) return null
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-sm font-medium leading-snug text-red-300">
      <CircleAlert className="mt-px h-4 w-4 shrink-0" aria-hidden />
      {children}
    </p>
  )
}

/** Przypomnienie nad przyciskiem: złe pola mogą być wyżej, poza ekranem. */
export function FixFieldsNote({ show }: { show: boolean }) {
  if (!show) return null
  return (
    <p className="rounded-lg bg-red-500/15 px-3 py-2 text-sm font-medium text-red-300">
      Popraw pola zaznaczone na czerwono.
    </p>
  )
}

/** Po 4 s wysyłania klient dostaje znak, że formularz działa, a to sieć jest wolna. */
export function SlowSendNote({ sending }: { sending: boolean }) {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    if (!sending) return setSlow(false)
    const t = window.setTimeout(() => setSlow(true), 4000)
    return () => window.clearTimeout(t)
  }, [sending])
  return (
    <p role="status" className="text-center text-sm text-white/75 empty:hidden">
      {slow ? 'Słaby zasięg, wysyłam dalej. Poczekaj jeszcze chwilę.' : ''}
    </p>
  )
}
