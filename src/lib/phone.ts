/**
 * Jedno sprawdzanie numeru telefonu dla wszystkich formularzy.
 * Wcześniej wystarczyło 9 cyfr razem z prefiksem, więc „+48 600 100 20" przechodziło jako dobry numer,
 * klient widział „Dziękuję!", a nie było jak oddzwonić.
 */
export type PhoneCheck =
  | { ok: true; /** Numer do zgłoszenia, zawsze w jednym zapisie: +48600100200. */ value: string }
  | { ok: false; error: string }

const PRZYKLAD = 'Wpisz 9 cyfr, np. 600 100 200.'

/** „000000000", „111111111" itp. */
const jednakowe = (cyfry: string) => new Set(cyfry).size === 1

export function checkPhone(raw: string): PhoneCheck {
  // „+44 (0)7911…": zera w nawiasie nie wybiera się z zagranicy
  let cyfry = raw.replace(/\(\s*0\s*\)/g, '').replace(/\D/g, '')
  if (!cyfry) return { ok: false, error: `Podaj numer telefonu. ${PRZYKLAD}` }

  let prefiks = /^[^\d+]*\+/.test(raw)
  if (!prefiks && cyfry.startsWith('00') && !jednakowe(cyfry)) {
    prefiks = true
    cyfry = cyfry.slice(2)
  }

  // Zagraniczny numer (np. ktoś pracuje za granicą, a dom ma w Polsce)
  if (prefiks && !cyfry.startsWith('48')) {
    return cyfry.length >= 8 && cyfry.length <= 15 && !jednakowe(cyfry)
      ? { ok: true, value: `+${cyfry}` }
      : { ok: false, error: 'Sprawdź numer. Po kierunkowym kraju czegoś brakuje albo jest za dużo cyfr.' }
  }

  // Polski numer. „48" odcinamy tylko, gdy cyfr jest więcej niż 9: samo 48 to też kierunkowy Radomia.
  let krajowy = cyfry
  if (prefiks || (cyfry.length > 9 && cyfry.startsWith('48'))) krajowy = cyfry.slice(2)
  if (krajowy.length === 10 && krajowy.startsWith('0')) krajowy = krajowy.slice(1)

  const roznica = krajowy.length - 9
  if (roznica < 0) {
    const ile = -roznica
    return { ok: false, error: `W numerze brakuje ${ile} ${ile === 1 ? 'cyfry' : 'cyfr'}. ${PRZYKLAD}` }
  }
  if (roznica > 0) {
    const cyfr = roznica === 1 ? 'cyfrę' : roznica < 5 ? 'cyfry' : 'cyfr'
    // Inaczej ktoś skróciłby zagraniczny numer do 9 cyfr i wyszedłby z niego polski numer obcej osoby.
    const zagraniczny = prefiks ? '' : ' Numer zagraniczny zacznij od +, np. +49.'
    return { ok: false, error: `W numerze jest o ${roznica} ${cyfr} za dużo. ${PRZYKLAD}${zagraniczny}` }
  }
  if (krajowy.startsWith('0') || jednakowe(krajowy)) {
    return { ok: false, error: `Ten numer wygląda na pomyłkę. ${PRZYKLAD}` }
  }
  return { ok: true, value: `+48${krajowy}` }
}

/** Numer do wysyłki. Gdyby był błędny (formularze na to nie pozwalają), idzie tak, jak go wpisano. */
export function normalizePhone(raw: string): string {
  const wynik = checkPhone(raw)
  return wynik.ok ? wynik.value : raw.trim()
}

/** Numer do pokazania klientowi: „600 100 200" (polski) albo „+49 …" bez zmian. */
export function formatPhone(raw: string): string {
  const numer = normalizePhone(raw)
  const krajowy = /^\+48(\d{3})(\d{3})(\d{3})$/.exec(numer)
  return krajowy ? krajowy.slice(1).join(' ') : numer
}
