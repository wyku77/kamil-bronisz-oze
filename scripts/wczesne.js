/**
 * Działa, zanim wczyta się kod strony (wolny internet). scripts/prerender.mjs wstawia ten plik do <head> obu stron,
 * a src/lib/start.tsx powtarza zebrane dotknięcia i go wyłącza. Linki i wpisywanie w pola działają bez tego.
 */
;(function () {
  var zepsute = false
  var komunikat, timer
  var w = (window.kbWczesne = {
    // { przycisk, y: miejsce na stronie, pisal: potem zajął się polem }; z formularzy wszystkie, poza tym tylko ostatni
    dotkniecia: [],
    dotkniete: false, // klient coś już zrobił po ostatnim skoku do sekcji, więc strony nie przewijamy
    koniec: function () {
      document.removeEventListener('click', lap, true)
      window.removeEventListener('error', blad, true)
      ruchy.forEach(function (r) {
        window.removeEventListener(r, dotkniecie, true)
      })
      window.removeEventListener('hashchange', skok)
      document.removeEventListener('focusin', pole, true)
      document.removeEventListener('input', pole, true)
      clearTimeout(timer)
      if (komunikat) komunikat.remove()
      zgas()
    },
  })

  function zgas() {
    w.dotkniecia.forEach(function (d) {
      d.przycisk.classList.remove('czeka')
    })
  }

  // Poza #root: dopisanie czegoś w środku kasowało wpisany numer, gdy kod strony jednak ruszył.
  function pokaz(tekst) {
    if (!komunikat) {
      komunikat = document.createElement('p')
      komunikat.className = 'komunikat-startu'
      komunikat.setAttribute('role', 'alert')
      document.body.appendChild(komunikat)
    }
    komunikat.innerHTML = tekst + ' <a href="__TELEFON_HREF__">Zadzwoń: __TELEFON__</a>'
  }

  function niedziala() {
    zgas()
    pokaz('Strona nie wczytała się do końca, więc nic nie zostało wysłane.')
  }

  function lap(e) {
    var b = e.target.closest && e.target.closest('#root button')
    if (!b) return
    e.preventDefault()
    e.stopPropagation() // kod strony mógł już ruszyć, a jeszcze nas nie wyłączył — zadziałałoby dwa razy
    zgas()
    w.dotkniecia = w.dotkniecia
      .filter(function (d) {
        return d.przycisk !== b && d.przycisk.form
      })
      .concat({ przycisk: b, y: window.scrollY, pisal: false })
    if (zepsute) return niedziala()
    w.dotkniecia.forEach(function (d) {
      d.przycisk.classList.add('czeka')
    })
    // Od pierwszego dotknięcia: kto niecierpliwie dotyka dalej, nie może przez to czekać dłużej.
    if (!timer)
      timer = setTimeout(function () {
        pokaz('Strona wolno się wczytuje. Nie musisz czekać.')
      }, 15000)
  }

  // Plik z kodem się nie wczytał (zerwane połączenie) albo przeglądarka jest za stara, żeby go uruchomić.
  function blad(e) {
    var plik = e.target && e.target.tagName === 'SCRIPT' ? e.target.src : e.filename
    if (!plik || plik.indexOf('/assets/') < 0) return
    zepsute = true
    clearTimeout(timer)
    if (w.dotkniecia.length) niedziala()
  }

  var ruchy = ['touchstart', 'pointerdown', 'keydown', 'wheel']
  function dotkniecie() {
    w.dotkniete = true
  }
  function skok() {
    w.dotkniete = false
  }
  function pole(e) {
    // isTrusted: src/lib/start.tsx też wysyła „input", gdy przekazuje Reactowi wpisany tekst
    if (!e.isTrusted || !e.target.matches('input:not([type=checkbox]):not([type=range]), select')) return
    w.dotkniecia.forEach(function (d) {
      d.pisal = true
    })
  }

  // Płynne przewijanie (index.css) dopiero, gdy klient czegoś dotknie. Włączone od początku psuło odświeżenie:
  // przeglądarka wracała w dobre miejsce, po czym płynnie odjeżdżała do sekcji z adresu (np. #kalkulator).
  function plynnie() {
    document.documentElement.classList.add('plynnie')
    window.removeEventListener('pointerdown', plynnie, true)
    window.removeEventListener('keydown', plynnie, true)
  }
  window.addEventListener('pointerdown', plynnie, true)
  window.addEventListener('keydown', plynnie, true)

  document.addEventListener('click', lap, true)
  window.addEventListener('error', blad, true)
  ruchy.forEach(function (r) {
    window.addEventListener(r, dotkniecie, { capture: true, passive: true })
  })
  window.addEventListener('hashchange', skok)
  document.addEventListener('focusin', pole, true)
  document.addEventListener('input', pole, true)
})()
