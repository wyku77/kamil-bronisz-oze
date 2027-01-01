import { StrictMode, useEffect, type ReactNode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { initClickTracking } from './trackClicks'

type Dotkniecie = { przycisk: HTMLButtonElement; y: number; pisal: boolean }

declare global {
  interface Window {
    /** Zbiera dotknięcia, zanim wczyta się kod strony (scripts/wczesne.js). */
    kbWczesne?: { dotkniecia: Dotkniecie[]; dotkniete: boolean; koniec: () => void }
  }
}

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
  else {
    // npm run dev — bez gotowego HTML i bez scripts/wczesne.js
    createRoot(root).render(calosc)
    document.documentElement.classList.add('plynnie')
  }
  // Globalne śledzenie kliknięć „Zadzwoń" / WhatsApp (konwersje „na telefon").
  initClickTracking()
}

function PoStarcie({ children }: { children: ReactNode }) {
  useEffect(nadrobWczesne, [])
  return children
}

/** Klient działał, zanim strona była gotowa: odczytujemy to, co wpisał, i powtarzamy jego dotknięcia. */
function nadrobWczesne() {
  const wczesne = window.kbWczesne
  if (!wczesne) return
  delete window.kbWczesne

  const pole = document.activeElement
  const kursor = pole instanceof HTMLInputElement ? { od: pole.selectionStart, do: pole.selectionEnd, tekst: pole.value } : null
  document.querySelectorAll<HTMLInputElement | HTMLSelectElement>('#root input, #root select').forEach(przekazWpisane)

  // Zbieranie kończymy dopiero tuż przed powtórzeniem, a całość idzie jednym ciągiem. Inaczej prawdziwe „Wyślij"
  // wciskało się przed powtórzony wybór terminu i zgłoszenie przepadało jako niekompletne.
  setTimeout(async () => {
    wczesne.koniec()
    // Przekazanie wpisanego tekstu przestawia kursor na koniec, a klient mógł właśnie poprawiać środek numeru.
    if (kursor?.od != null && pole === document.activeElement && (pole as HTMLInputElement).value === kursor.tekst)
      (pole as HTMLInputElement).setSelectionRange(kursor.od, kursor.do)

    const pisze = !!document.activeElement?.matches('#root input:not([type=checkbox]):not([type=range]), #root select')
    for (const d of wczesne.dotkniecia.sort((a, b) => kolejnosc(a) - kolejnosc(b))) {
      if (!doPowtorzenia(d, pisze && d.pisal)) continue
      d.przycisk.click()
      await null // React zapisuje zmianę, zanim powtórzymy następne dotknięcie
    }
  })
}

/**
 * Strona nie może odciągnąć klienta od tego, co robi teraz. Dlatego:
 * - wybory w formularzach powtarzamy zawsze, bo niczego nie przesuwają;
 * - numer wysyłamy zawsze, chyba że klient pisze dalej, a formularz nie jest jeszcze wypełniony;
 * - resztę (menu, pytania, „Oblicz") tylko wtedy, gdy klient nie pisze i nadal jest w tym miejscu strony.
 */
function doPowtorzenia({ przycisk, y }: Dotkniecie, pisze: boolean) {
  const { form } = przycisk
  if (!przycisk.isConnected) return false
  if (form && przycisk.type !== 'submit') return true
  if (form?.querySelector('[type="tel"]')) return !pisze || wypelniony(form)
  return !pisze && Math.abs(window.scrollY - y) <= window.innerHeight / 2
}

/** Pola wymagane mają treść, a w grupie przycisków (termin) coś jest wybrane. */
const wypelniony = (form: HTMLFormElement) =>
  [...form.querySelectorAll('[aria-required="true"], [role="group"]')].every((pole) =>
    pole instanceof HTMLInputElement && pole.type === 'checkbox'
      ? pole.checked
      : pole instanceof HTMLInputElement || pole instanceof HTMLSelectElement
        ? pole.value.trim()
        : pole.querySelector('[aria-pressed="true"]'),
  )

/** „Oblicz" i „Wyślij" po wyborach w formularzu, bo mają je objąć; przycisk spoza formularza był dotknięty ostatni. */
const kolejnosc = ({ przycisk }: Dotkniecie) => (!przycisk.form ? 2 : przycisk.type === 'submit' ? 1 : 0)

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
