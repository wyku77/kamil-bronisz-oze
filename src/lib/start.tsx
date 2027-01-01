import { StrictMode, useEffect, type ReactNode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { initClickTracking } from './trackClicks'

/** Zbiera dotknięcia przycisków, zanim wczyta się kod strony — skrypt w <head> obu stron. */
type Wczesne = { przycisk: HTMLButtonElement | null; y: number; lap: (e: Event) => void }

/**
 * Uruchamia stronę na gotowym HTML (scripts/prerender.mjs). React podpina się pod istniejącą treść zamiast
 * rysować ją drugi raz, więc pierwsze rysowanie musi dać dokładnie ten sam wynik co przy budowaniu: wszystko,
 * co zależy od przeglądarki, daty czy pamięci klienta, ustawiamy dopiero w useEffect.
 */
export function uruchom(strona: ReactNode) {
  const root = document.getElementById('root')!
  const calosc = (
    <StrictMode>
      <PoStarcie>{strona}</PoStarcie>
    </StrictMode>
  )
  if (root.firstElementChild) hydrateRoot(root, calosc)
  else createRoot(root).render(calosc) // npm run dev — bez gotowego HTML
  // Globalne śledzenie kliknięć „Zadzwoń" / WhatsApp (konwersje „na telefon").
  initClickTracking()
}

function PoStarcie({ children }: { children: ReactNode }) {
  useEffect(nadrobWczesne, [])
  return children
}

/** Klient działał, zanim strona była gotowa: odczytujemy to, co wpisał, i powtarzamy jego ostatnie dotknięcie. */
function nadrobWczesne() {
  const okno = window as Window & { kbWczesne?: Wczesne }
  const wczesne = okno.kbWczesne
  if (!wczesne) return
  delete okno.kbWczesne
  document.removeEventListener('click', wczesne.lap, true)

  document.querySelectorAll<HTMLInputElement | HTMLSelectElement>('#root input, #root select').forEach(przekazWpisane)

  const { przycisk, y } = wczesne
  przycisk?.classList.remove('czeka')
  // Nie powtarzamy, gdy klient zdążył już odejść w inne miejsce strony.
  if (przycisk?.isConnected && Math.abs(window.scrollY - y) < window.innerHeight / 2) setTimeout(() => przycisk.click())
}

/** React nie wie o tym, co wpisano (albo co przeglądarka odtworzyła po odświeżeniu) przed jego startem. */
function przekazWpisane(pole: HTMLInputElement | HTMLSelectElement) {
  if (pole instanceof HTMLSelectElement) {
    const domyslna = [...pole.options].find((o) => o.defaultSelected)?.value ?? pole.options[0]?.value
    if (pole.value !== domyslna) pole.dispatchEvent(new Event('change', { bubbles: true }))
  } else if (pole.type === 'checkbox') {
    if (pole.checked === pole.defaultChecked) return
    pole.checked = pole.defaultChecked
    pole.click()
  } else if (pole.value !== pole.defaultValue) {
    const wpisane = pole.value
    // Najpierw wartość znana Reactowi, potem wpisana — ustawiona „za jego plecami", żeby zauważył zmianę.
    pole.value = pole.defaultValue
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(pole, wpisane)
    pole.dispatchEvent(new Event('input', { bubbles: true }))
  }
}
