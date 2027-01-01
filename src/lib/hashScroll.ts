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
    window.removeEventListener('load', poWczytaniu)
  }
  zdarzenia.forEach((z) => window.addEventListener(z, koniec, { passive: true }))

  let miejsce: number | undefined
  const sprawdz = () => {
    const sekcja = document.getElementById(id)
    // Kod strony nie czeka na arkusz stylów. Bez niego sekcja jest gdzie indziej, a każde nasze przewinięcie
    // wyłącza pilnowanie kotwicy przez samą przeglądarkę.
    if (!sekcja || Number.isNaN(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop))) return
    const gora = sekcja.getBoundingClientRect().top
    if (Math.abs(gora - odstepOdGory()) > 40) sekcja.scrollIntoView({ behavior: 'instant', block: 'start' })
    miejsce = window.scrollY
  }
  ;[50, 400, 1000].forEach((ms) => timery.push(window.setTimeout(sprawdz, ms)))
  // Ostatni raz po wczytaniu stylów i zdjęć — chyba że klient przewinął stronę sam, bez dotykania jej (na iPhonie
  // stuknięcie w zegar u góry ekranu wraca na początek strony).
  function poWczytaniu() {
    if (miejsce !== undefined && Math.abs(window.scrollY - miejsce) > 40) return koniec()
    timery.push(window.setTimeout(sprawdz, 50), window.setTimeout(koniec, 1100))
  }
  if (document.readyState === 'complete') timery.push(window.setTimeout(koniec, 1100))
  else window.addEventListener('load', poWczytaniu)
  return koniec
}
