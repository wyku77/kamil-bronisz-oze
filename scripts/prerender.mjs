/**
 * Gotowy HTML obu stron: głównej i Czystego Powietrza.
 *
 * Po `vite build` strony to pusty <div id="root"></div>. Klient czekałby na wczytanie kodu, a roboty (Bing,
 * Facebook, crawlery AI) widziałyby pustą stronę. Ten skrypt buduje src/prerender.tsx dla Node, rysuje strony
 * i wstawia treść do dist/*.html. W przeglądarce React tylko podpina się pod nią (src/lib/start.tsx).
 *
 * W <head> zmieniamy tylko dwie rzeczy (meta i dane strukturalne zostają nietknięte):
 * - dochodzi scripts/wczesne.js, czyli obsługa dotknięć, zanim wczyta się kod strony;
 * - kod strony przenosimy na koniec <body> i dajemy mu async. Inaczej przeglądarka kończyła wczytywanie dopiero
 *   z nim: na wolnym internecie klient tracił wtedy pole, w którym właśnie wpisywał numer.
 *
 * Uruchamiane automatycznie jako `postbuild` (po `npm run build`). Inny katalog niż dist: podaj go jako argument.
 */
import { build, transformWithEsbuild } from 'vite'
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
  const { strony, site } = await import(pathToFileURL(join(ROBOCZY, 'prerender.js')).href)
  const wczesne = (await transformWithEsbuild(readFileSync('scripts/wczesne.js', 'utf8'), 'wczesne.js', { minify: true, target: 'es2015' })).code
    .replace('__TELEFON_HREF__', site.phoneHref)
    .replace('__TELEFON__', site.phone)
    .trim()
  for (const [plik, tresc] of Object.entries(strony())) {
    // Te same obrazki muszą leżeć w paczce dla przeglądarki — inaczej na stronie byłyby puste miejsca.
    for (const [, zasob] of tresc.matchAll(/\.\/(assets\/[^"\s,]+)/g)) {
      if (!existsSync(join(DIST, zasob))) throw new Error(`${plik}: brak pliku ${zasob}`)
    }
    const sciezka = join(DIST, plik)
    const szablon = readFileSync(sciezka, 'utf8')
    let wynik = szablon
    const podmien = (co, na) => {
      const nowy = wynik.replace(co, na)
      if (nowy === wynik) throw new Error(`${plik}: nie znaleziono ${co}`)
      wynik = nowy
    }
    let kod
    podmien(/<script type="module" crossorigin src="([^"]+)"><\/script>/, (_, src) => {
      kod = src
      return `<link rel="modulepreload" crossorigin href="${src}">`
    })
    podmien('<meta charset="UTF-8" />', (meta) => `${meta}\n    <script>${wczesne}</script>`)
    podmien(
      '<div id="root"></div>',
      () => `<div id="root">${tresc}</div>\n    <script type="module" async crossorigin src="${kod}"></script>`,
    )
    writeFileSync(sciezka, wynik)
    console.log(`✓ ${plik}: wstawiono ${Math.round(tresc.length / 1024)} KB treści`)
  }
} finally {
  rmSync(ROBOCZY, { recursive: true, force: true })
}
