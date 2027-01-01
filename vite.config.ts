import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

// https://vitejs.dev/config/
export default defineConfig({
  // Ścieżki względne — działa zarówno pod adresem GitHub Pages
  // (https://uzytkownik.github.io/repo/) jak i na domenie własnej (https://kamilbronisz.pl/).
  base: './',
  plugins: [react()],
  // Obrazki importowane w kodzie dostają w przeglądarce ten sam adres względny, co w gotowym HTML
  // (scripts/prerender.mjs) — obie strony leżą w głównym katalogu witryny. Kod i style wczytywane później
  // (np. PDF) zostają przy adresie względem pliku, inaczej przeglądarka szuka ich w assets/assets/.
  experimental: {
    renderBuiltUrl: (plik, { hostType }) =>
      hostType === 'js' && !/\.(js|css)$/.test(plik) ? `./${plik}` : { relative: true },
  },
  // Dzień publikacji — do odliczania dni w gotowym HTML (SubsidyDeadline.tsx).
  define: { __DZIEN_BUDOWY__: JSON.stringify(new Date().toISOString().slice(0, 10)) },
  build: {
    // Logotypy zawsze jako osobne pliki. Vite domyślnie wkleja obrazki do 4 KB prosto w kod strony —
    // wtedy telefon pobierałby też białe wersje, których nie pokazuje (patrz Brands.tsx). Portret podobnie:
    // wklejony powtarzałby się w HTML i w kodzie.
    assetsInlineLimit: (file) => (/assets\/(marki|producenci|kamil)/.test(file) ? false : undefined),
    // Dwie strony w jednej aplikacji: strona główna (magazyny energii) i podstrona Czyste Powietrze.
    // Wspólne komponenty (nawigacja, stopka, formularze) trafiają do wspólnego pliku JS.
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        cp: fileURLToPath(new URL('./czyste-powietrze.html', import.meta.url)),
      },
    },
  },
  server: {
    port: 5174,
    open: true,
  },
})
