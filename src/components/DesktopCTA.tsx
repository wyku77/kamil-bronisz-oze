import { useEffect, useState } from 'react'
import { Phone } from 'lucide-react'
import { site, googleReviews } from '../data/content'
import { track } from '../lib/analytics'

/**
 * Dyskretny pasek z „Zadzwoń" i „Zostaw numer" na tablecie i mniejszym laptopie (640–1279 px), po przewinięciu.
 * Na telefonie robi to MobileCTA, a od 1280 px numer i przycisk są stale w górnym pasku.
 * Zakres szerokości i wysokości ekranu: .pasek-kontaktu w index.css. Wyśrodkowany na dole — nie koliduje
 * z pływającym WhatsAppem.
 */
export function DesktopCTA() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 800)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div
      role="region"
      aria-label="Szybki kontakt"
      className={`pasek-kontaktu fixed bottom-5 left-1/2 z-30 -translate-x-1/2 transition-all duration-200 ${
        show ? '' : 'invisible translate-y-6 opacity-0'
      }`}
    >
      <div className="flex items-center gap-2.5 whitespace-nowrap rounded-full border border-white/10 bg-ink-900/90 py-1.5 pl-4 pr-1.5 shadow-card backdrop-blur">
        <p className="text-sm text-white/75">
          <span className="font-semibold text-gold-300">★ {googleReviews.rating}</span>
          <span className="mx-1.5 text-white/30" aria-hidden>
            •
          </span>
          oddzwaniam w 1 h
        </p>
        <a
          href={site.phoneHref}
          onClick={() => track.ctaClick('desktopbar_call')}
          className="btn-ghost min-h-11 !px-4 !py-1.5 !text-sm"
        >
          <Phone className="h-4 w-4" /> Zadzwoń
        </a>
        <a
          href="#zostaw-numer"
          onClick={() => track.ctaClick('desktopbar_leadform')}
          className="btn-primary min-h-11 !px-4 !py-1.5 !text-sm"
        >
          Zostaw numer
        </a>
      </div>
    </div>
  )
}
