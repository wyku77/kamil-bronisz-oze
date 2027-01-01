import { renderToString } from 'react-dom/server'
import App from './App'
import CpApp from './cp/CpApp'
import { ustawWhatsappCp } from './data/cp'

export { site } from './data/content' // numer telefonu do scripts/wczesne.js

/** Treść stron do wstawienia w gotowy HTML (scripts/prerender.mjs). Nie trafia do przeglądarki klienta. */
export function strony() {
  const glowna = renderToString(<App />)
  ustawWhatsappCp() // zmienia wspólne dane, więc dopiero po stronie głównej
  return { 'index.html': glowna, 'czyste-powietrze.html': renderToString(<CpApp />) }
}
