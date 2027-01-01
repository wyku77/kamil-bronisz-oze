import { useEffect, useState } from 'react'
import { getConsent, setConsent } from '../lib/consent'
import { hasTrackers, loadTrackers } from '../lib/tracking'

/**
 * Baner zgody na cookies. Pokazuje się tylko, gdy skonfigurowano narzędzia
 * śledzące (GTM/Pixel/Ads). Narzędzia ładują się dopiero po „Akceptuję".
 */
export function ConsentBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!hasTrackers) return
    const consent = getConsent()
    if (consent === 'granted') {
      loadTrackers()
    } else if (consent === null) {
      setVisible(true)
    }
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('cookies-open', visible)
    return () => document.documentElement.classList.remove('cookies-open')
  }, [visible])

  if (!hasTrackers || !visible) return null

  const accept = () => {
    setConsent('granted')
    loadTrackers()
    setVisible(false)
  }
  const reject = () => {
    setConsent('denied')
    setVisible(false)
  }

  return (
    // Telefon: niska belka u góry, pod logo. Wcześniej leżała na dolnym pasku i zasłaniała „Zadzwoń", WhatsApp
    // i formularz każdemu, kto jej nie zamknął. Warstwa z-45: nad treścią, ale pod nagłówkiem (50) i menu (60) — przy otwartym menu
    // przyciski banera i tak nie działają.
    // Od sm mała karta w lewym dolnym rogu, do xl nad paskiem „Zadzwoń / Zostaw numer” (index.css).
    <div
      role="region"
      aria-label="Zgoda na cookies"
      className="baner-cookies fixed inset-x-0 top-[72px] z-[45] px-2 sm:inset-x-auto sm:bottom-4 sm:left-4 sm:top-auto sm:w-[340px] sm:px-0"
    >
      <div className="rounded-2xl border border-white/15 bg-ink-900/95 p-3 shadow-2xl backdrop-blur sm:p-4">
        <p className="text-[13px] leading-snug text-white/75">
          Cookies do analityki i reklam —{' '}
          <a href="polityka-prywatnosci.html" target="_blank" rel="noopener" className="font-medium text-gold-300 underline">
            szczegóły
          </a>
          .
        </p>
        <div className="mt-2.5 flex gap-2">
          <button type="button" onClick={reject} className="btn-ghost min-h-[44px] flex-1 whitespace-nowrap !px-3 !py-2 !text-[13px]">
            Tylko niezbędne
          </button>
          <button type="button" onClick={accept} className="btn-primary min-h-[44px] flex-1 whitespace-nowrap !px-3 !py-2 !text-[13px]">
            Akceptuję
          </button>
        </div>
      </div>
    </div>
  )
}
