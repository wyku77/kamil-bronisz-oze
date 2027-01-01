import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { formatNumber } from '../../lib/format'
import { bezAnimacji, gdyWidac } from '../../lib/ruch'

type CountUpProps = {
  to: number
  from?: number
  /** Czas trwania animacji w sekundach. */
  duration?: number
  decimals?: number
  prefix?: string
  suffix?: string
  className?: string
}

/**
 * Animowany licznik (count-up). Startuje, gdy pojawi się na ekranie.
 * Reaguje na zmianę `to` (np. po przeliczeniu kalkulatora) — animuje od bieżącej wartości.
 * Czytnik ekranu dostaje od razu wynik końcowy, bez przelatujących liczb.
 */
export function CountUp({ to, from = 0, duration = 1.4, decimals = 0, prefix = '', suffix = '', className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  // W gotowym HTML i przy wyłączonych animacjach od razu wartość końcowa — nigdy „0 zł".
  const [value, setValue] = useState(to)
  const startedFrom = useRef(from)

  useLayoutEffect(() => {
    if (!bezAnimacji()) setValue(startedFrom.current)
  }, [])

  useEffect(() => {
    if (bezAnimacji() || !ref.current) {
      setValue(to)
      startedFrom.current = to
      return
    }
    let raf = 0
    const przestan = gdyWidac(
      ref.current,
      () => {
        const start = startedFrom.current
        const startTime = performance.now()
        const tick = (now: number) => {
          const progress = Math.min((now - startTime) / (duration * 1000), 1)
          // easeOutExpo
          const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress)
          setValue(start + (to - start) * eased)
          if (progress < 1) raf = requestAnimationFrame(tick)
          else startedFrom.current = to
        }
        raf = requestAnimationFrame(tick)
      },
      '-40px',
    )
    return () => {
      przestan()
      cancelAnimationFrame(raf)
    }
  }, [to, duration])

  const tekst = (n: number) => `${prefix}${formatNumber(n, decimals)}${suffix}`

  // „Duch" rezerwuje docelową szerokość, więc liczba animuje się w miejscu —
  // bez przeskakiwania układu (layout shift) podczas zliczania.
  return (
    <span ref={ref} className={className} style={{ display: 'inline-grid', fontVariantNumeric: 'tabular-nums' }}>
      <span className="sr-only">{tekst(to)}</span>
      <span aria-hidden="true" className="licznik-wynik" style={{ visibility: 'hidden', gridArea: '1 / 1' }}>
        {tekst(to)}
      </span>
      <span aria-hidden="true" className="licznik-ruch" style={{ gridArea: '1 / 1' }}>
        {tekst(value)}
      </span>
    </span>
  )
}
