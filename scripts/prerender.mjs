/**
 * Gotowy HTML obu stron: głównej i Czystego Powietrza.
 *
 * Po `vite build` strony to pusty <div id="root"></div>. Klient czekałby na wczytanie kodu, a roboty (Bing,
 * Facebook, crawlery AI) widziałyby pustą stronę. Ten skrypt buduje src/prerender.tsx dla Node, rysuje strony
 * i wstawia treść do dist/*.html. W przeglądarce React tylko podpina się pod nią (src/lib/start.tsx).
 *
 * Wstawiamy WYŁĄCZNIE zawartość #root — nagłówek <head> (meta, dane strukturalne, czcionki) zostaje nietknięty.
 *
 * Uruchamiane automatycznie jako `postbuild` (po `npm run build`). Inny katalog niż dist: podaj go jako argument.
 */
import { build } from 'vite'
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const DIST = resolve(process.argv[2] ?? 'dist')
const ROBOCZY = resolve('node_modules/.prerender')

await build({
  logLevel: 'warn',
  build: { ssr: 'src/prerender.tsx', outDir: ROBOCZY, emptyOutDir: true, copyPublicDir: false },
})

try {
  const { strony } = await import(pathToFileURL(join(ROBOCZY, 'prerender.js')).href)
  for (const [plik, tresc] of Object.entries(strony())) {
    // Te same obrazki muszą leżeć w paczce dla przeglądarki — inaczej na stronie byłyby puste miejsca.
    for (const [, zasob] of tresc.matchAll(/\.\/(assets\/[^"\s,]+)/g)) {
      if (!existsSync(join(DIST, zasob))) throw new Error(`${plik}: brak pliku ${zasob}`)
    }
    const sciezka = join(DIST, plik)
    const szablon = readFileSync(sciezka, 'utf8')
    const wynik = szablon.replace('<div id="root"></div>', () => `<div id="root">${tresc}</div>`)
    if (wynik === szablon) throw new Error(`Nie znaleziono pustego <div id="root"></div> w ${plik}`)
    writeFileSync(sciezka, wynik)
    console.log(`✓ ${plik}: wstawiono ${Math.round(tresc.length / 1024)} KB treści`)
  }
} finally {
  rmSync(ROBOCZY, { recursive: true, force: true })
}
