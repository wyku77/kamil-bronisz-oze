/** Ile miejsca u góry zajmuje pasek menu (scroll-padding-top w index.css; więcej, gdy widać baner cookies). */
export const odstepOdGory = () => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 88

/**
 * Wejście z linku z kotwicą (np. /#poradnik, /#kontakt). Gdy wczytują się czcionki i zdjęcia, wysokość strony
 * jeszcze się zmienia — klient czasem zostawał na samej górze albo lądował daleko za sekcją.
 * Przez pierwszą chwilę pilnujemy więc położenia sekcji. Przestajemy, gdy klient sam czegoś dotknie.
 */
export function przewinDoKotwicy(): () => void {
  // Klient zdążył już coś zrobić, zanim wczytał się kod strony (wolny internet) — nie odrywamy go od tego.
  if (window.kbWczesne?.dotkniete) return () => {}
  let id = window.location.hash.slice(1)
  try {
    id = decodeURIComponent(id)
  } catch {
    /* uszkodzony adres (np. „#%zz") nie może zatrzymać całej strony */
  }
  // Po odświeżeniu i „wstecz" przeglądarka sama wraca do poprzedniego miejsca — tego nie ruszamy.
  const wejscie = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  if (!id || id === 'top' || (wejscie && wejscie.type !== 'navigate')) return () => {}

  const zdarzenia = ['wheel', 'touchstart', 'keydown', 'pointerdown', 'mousedown'] as const
  const timery: number[] = []
  const koniec = () => {
    timery.forEach((t) => window.clearTimeout(t))
    zdarzenia.forEach((z) => window.removeEventListener(z, koniec))
  }
  zdarzenia.forEach((z) => window.addEventListener(z, koniec, { passive: true }))

  const sprawdz = () => {
    const sekcja = document.getElementById(id)
    if (!sekcja) return
    const gora = sekcja.getBoundingClientRect().top
    if (Math.abs(gora - odstepOdGory()) > 40) sekcja.scrollIntoView({ behavior: 'instant', block: 'start' })
  }
  ;[50, 400, 1000].forEach((ms) => timery.push(window.setTimeout(sprawdz, ms)))
  timery.push(window.setTimeout(koniec, 1100))
  return koniec
}
