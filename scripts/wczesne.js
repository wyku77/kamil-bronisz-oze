/**
 * Działa, zanim wczyta się kod strony (wolny internet). scripts/prerender.mjs wstawia ten plik do <head> obu stron,
 * a src/lib/start.tsx powtarza zebrane dotknięcia i go wyłącza. Linki i wpisywanie w pola działają bez tego.
 */
;(function () {
  var zepsute = false
  var komunikat, timer
  var w = (window.kbWczesne = {
    przyciski: [], // dotknięte przyciski; z jednego formularza wszystkie, poza tym tylko ostatni
    y: 0,
    dotkniete: false, // klient coś już zrobił po ostatnim skoku do sekcji, więc strony nie przewijamy
    koniec: function () {
      document.removeEventListener('click', lap, true)
      window.removeEventListener('error', blad, true)
      ruchy.forEach(function (r) {
        window.removeEventListener(r, dotkniecie, true)
      })
      window.removeEventListener('hashchange', skok)
      clearTimeout(timer)
      if (komunikat) komunikat.remove()
      zgas()
    },
  })

  function zgas() {
    w.przyciski.forEach(function (b) {
      b.classList.remove('czeka')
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
    zgas()
    w.przyciski = w.przyciski
      .filter(function (x) {
        return x !== b && b.form && x.form === b.form
      })
      .concat(b)
    w.y = window.scrollY
    if (zepsute) return niedziala()
    w.przyciski.forEach(function (x) {
      x.classList.add('czeka')
    })
    clearTimeout(timer)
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
    if (w.przyciski.length) niedziala()
  }

  var ruchy = ['touchstart', 'pointerdown', 'keydown', 'wheel']
  function dotkniecie() {
    w.dotkniete = true
  }
  function skok() {
    w.dotkniete = false
  }

  document.addEventListener('click', lap, true)
  window.addEventListener('error', blad, true)
  ruchy.forEach(function (r) {
    window.addEventListener(r, dotkniecie, { capture: true, passive: true })
  })
  window.addEventListener('hashchange', skok)
})()
