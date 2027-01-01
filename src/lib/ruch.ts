import { useEffect, useState, type RefObject } from 'react'

/** Klient wyłączył animacje w telefonie lub komputerze. */
export const bezAnimacji = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Ta sama krzywa ruchu w całej stronie: szybki start, miękkie dojście. */
export const KRZYWA = 'cubic-bezier(0.22, 1, 0.36, 1)'

/** Jednorazowo wywołuje `start`, gdy element wjedzie w ekran. Zwraca sprzątanie — do użycia w useEffect. */
export function gdyWidac(el: Element, start: () => void, margines = '0px') {
  const io = new IntersectionObserver(
    ([wpis]) => {
      if (!wpis.isIntersecting) return
      io.disconnect()
      start()
    },
    { rootMargin: margines },
  )
  io.observe(el)
  return () => io.disconnect()
}

/** Słupki wykresu (elementy z data-slupek) rosną od dołu, gdy wykres wjedzie w ekran. */
export function useRosnaceSlupki(ref: RefObject<HTMLElement>, czas: number, odstep: number) {
  useEffect(() => {
    const el = ref.current
    if (!el || bezAnimacji()) return
    return gdyWidac(el, () =>
      el.querySelectorAll<HTMLElement>('[data-slupek]').forEach((s, i) => {
        s.style.transformOrigin = 'bottom'
        s.animate([{ transform: 'scaleY(0)' }, { transform: 'none' }], {
          duration: czas,
          delay: i * odstep,
          easing: KRZYWA,
          fill: 'backwards',
        })
      }),
    )
  }, [ref, czas, odstep])
}

/** Zostawia zamykany element na stronie jeszcze przez `ms`, żeby było widać animację znikania. */
export function useZnikanie(otwarte: boolean, ms: number) {
  const [naStronie, setNaStronie] = useState(otwarte)
  useEffect(() => {
    if (otwarte) {
      setNaStronie(true)
      return
    }
    const t = window.setTimeout(() => setNaStronie(false), ms)
    return () => window.clearTimeout(t)
  }, [otwarte, ms])
  return otwarte || naStronie
}
