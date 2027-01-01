import { useEffect, useRef, type ReactNode, type Ref } from 'react'

type Direction = 'up' | 'down' | 'left' | 'right' | 'none'

const offset: Record<Direction, string> = {
  up: 'translateY(28px)',
  down: 'translateY(-28px)',
  left: 'translateX(40px)',
  right: 'translateX(-40px)',
  none: 'none',
}

type RevealProps = {
  children: ReactNode
  className?: string
  delay?: number
  direction?: Direction
  as?: 'div' | 'section' | 'li' | 'article'
}

/** Ile px przed wjechaniem na ekran zaczyna się animacja — przy szybkim przewijaniu nie widać pustych miejsc. */
const ZAPAS = 120

/**
 * Animacja wejścia przy przewijaniu. Treść jest domyślnie widoczna, a ukrywamy na chwilę tylko to, co leży
 * POD ekranem. Wcześniej każdy element startował jako niewidoczny: po uruchomieniu strony gotowy już tekst
 * znikał klientowi sprzed oczu i wracał.
 */
export function Reveal({ children, className, delay = 0, direction = 'up', as = 'div' }: RevealProps) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window) || !el.animate) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let hidden = false
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!hidden) {
          const { top, left, right } = entry.boundingClientRect
          const below = top > window.innerHeight + ZAPAS && right > 0 && left < window.innerWidth
          if (!below) return observer.disconnect()
          hidden = true
          el.style.opacity = '0'
          return
        }
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return
        observer.disconnect()
        el.style.opacity = ''
        if (entry.isIntersecting)
          el.animate(
            [
              { opacity: 0, transform: offset[direction] },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 650, delay: delay * 1000, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' },
          )
      },
      { rootMargin: `0px 0px ${ZAPAS}px 0px` },
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      el.style.opacity = ''
    }
  }, [delay, direction])

  const Tag = as as 'div'
  return (
    <Tag ref={ref as Ref<HTMLDivElement>} className={className}>
      {children}
    </Tag>
  )
}
