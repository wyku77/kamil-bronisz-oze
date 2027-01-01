import { cpQuiz, type CpQuestion } from '../data/cp'
import type { CpAnswers } from '../lib/leads'

/**
 * Logika quizu Czystego Powietrza: które pytania zadać i jaki pokazać wynik wstępny.
 * Zasady: program obowiązujący od 20.07.2026 (czystepowietrze.gov.pl). Przy zmianie programu
 * popraw ten plik razem z tabelą progów i FAQ w src/data/cp.ts.
 */

const NA_PALIWO_STALE = ['wegiel', 'drewno']

/**
 * Czy obecne źródło ciepła daje prawo do dotacji na nowe:
 * „tak" = paliwo stałe poniżej 5 klasy, „nie" = gaz, prąd, 5 klasa, „sprawdz" = nie wiadomo.
 */
export function noweZrodloPrzysluguje(a: CpAnswers): 'tak' | 'nie' | 'sprawdz' {
  if (a.heat === 'gaz' || a.heat === 'elektr') return 'nie'
  if (a.heat && NA_PALIWO_STALE.includes(a.heat)) {
    if (a.boiler === 'klasa5') return 'nie'
    if (a.boiler === 'ponizej5') return 'tak'
  }
  return 'sprawdz'
}

/** Pytania dla tego klienta, w kolejności. Zbędne pomijamy, żeby quiz był krótki (5–7 pytań). */
export function pytaniaDla(a: CpAnswers): CpQuestion[] {
  return cpQuiz.questions.filter((q) => {
    // Nie-właściciel: wynik od razu, bez dalszych pytań
    if (a.years === 'nie') return q.key === 'years'
    if (q.key === 'boiler') return a.heat === null || NA_PALIWO_STALE.includes(a.heat)
    if (q.key === 'newsrc') return noweZrodloPrzysluguje(a) !== 'nie'
    return true
  })
}

/** Zmiana jednej odpowiedzi + wyczyszczenie tych, które przestały mieć sens (np. klasa pieca po wyborze gazu). */
export function zapiszOdpowiedz(a: CpAnswers, key: keyof CpAnswers, value: string): CpAnswers {
  const next: CpAnswers = { ...a, [key]: value }
  if (key === 'years') next.owner = value === 'nie' ? 'nie' : 'tak'
  if (key === 'heat' && !NA_PALIWO_STALE.includes(value)) next.boiler = null
  if (noweZrodloPrzysluguje(next) === 'nie') next.newsrc = null
  return next
}

export type Wynik = {
  /** ok = zwykła kwalifikacja, czesc = bez nowego źródła ciepła, uwaga = coś trzeba wyjaśnić, nie = na razie bez szans */
  ton: 'ok' | 'czesc' | 'uwaga' | 'nie'
  tytul: string
  /** Np. „do 70%". Brak, gdy na dotację nie ma co liczyć. */
  poziom?: string
  poziomOpis?: string
  punkty: string[]
}

const LAT_WYMAGANE =
  'Program wymaga **3 lat własności**. Rok wystarczy, jeśli masz co najmniej połowę domu z zakupu albo z darowizny lub dożywocia od rodziców czy dziadków.'

export function wynikDla(a: CpAnswers): Wynik {
  if (a.years === 'nie') {
    return {
      ton: 'nie',
      tytul: 'Wniosek składa właściciel domu',
      punkty: [
        'Dotację może dostać tylko **właściciel lub współwłaściciel** domu jednorodzinnego. Jeśli to ktoś z rodziny, quiz wypełnij z jego odpowiedziami.',
        'Jesteś w trakcie zakupu albo masz inną sytuację? Zostaw numer, sprawdzę ją osobno.',
      ],
    }
  }

  const nowe = noweZrodloPrzysluguje(a)
  const punkty: string[] = []

  // 1. Warunek własności na początku — od niego zależy, czy reszta w ogóle ma znaczenie
  if (a.years === '1do3') punkty.push(LAT_WYMAGANE)

  // 2. Na co można dostać dotację
  if (nowe === 'nie') {
    const czemu =
      a.heat === 'gaz' ? 'Przy piecu gazowym' : a.heat === 'elektr' ? 'Przy ogrzewaniu elektrycznym' : 'Przy piecu 5 klasy'
    punkty.push(
      `${czemu} program **nie dopłaca do nowego źródła ciepła**. Dotacja może objąć ocieplenie, okna, drzwi, bramy garażowe i rekuperację.`,
    )
    if (a.insul === 'tak') punkty.push('Dom jest już ocieplony, więc audyt pokaże, które z tych prac mają jeszcze sens.')
  } else {
    if (nowe === 'sprawdz') {
      punkty.push(
        a.heat === 'inne'
          ? 'Dotacja na nowe ogrzewanie jest dla osób, które teraz palą węglem lub drewnem w piecu **poniżej 5 klasy**. Muszę sprawdzić, jak to wygląda u Ciebie.'
          : 'Najpierw trzeba ustalić klasę pieca. Do wymiany kwalifikują się piece **poniżej 5 klasy**. Pomogę Ci to sprawdzić na tabliczce.',
      )
    }
    punkty.push(
      a.insul === 'tak'
        ? 'Dotacja może objąć **wymianę pieca**. Czy warto zrobić coś jeszcze, pokaże audyt.'
        : a.insul === 'czesc'
          ? 'Dotacja może objąć **wymianę pieca i dokończenie ocieplenia**, a także okna, drzwi i rekuperację.'
          : 'Dotacja może objąć **wymianę pieca i ocieplenie domu**, a także okna, drzwi i rekuperację.',
    )
  }

  if (a.years === 'ponizej1') {
    return { ton: 'nie', tytul: 'Na razie za wcześnie na wniosek', punkty: [LAT_WYMAGANE, 'Dom ze spadku lub zasiedzenia nie ma tego ograniczenia. Zostaw numer, a powiem, kiedy i z czym możesz ruszyć.'] }
  }
  if (a.income === 'ponad135tys') {
    return {
      ton: 'nie',
      tytul: 'Dochód jest powyżej progu programu',
      punkty: [
        'Osoba, która składa wniosek, może mieć **najwyżej 135\u00a0000\u00a0zł dochodu rocznie** (według PIT).',
        'Dom ma drugiego właściciela z niższym dochodem? Zostaw numer, sprawdzę, czy może złożyć wniosek.',
      ],
    }
  }

  // 3. Następny krok
  punkty.push('Następny krok to **audyt energetyczny**. Jest obowiązkowy, a zakres prac musi z niego wynikać.')

  // 4. Poziom dotacji — zależy od dochodu, nie od ocieplenia
  const poziomy: Record<string, [string, string]> = {
    do1300: [
      'do 100%',
      a.insul === 'tak'
        ? 'kosztów netto. Warunek: dom potrzebuje na ogrzewanie ponad 140 kWh/m² rocznie. Przy ocieplonym domu może wyjść poziom do 70%.'
        : 'kosztów netto. Warunek: audyt wykaże, że dom potrzebuje na ogrzewanie ponad 140 kWh/m² rocznie. Inaczej liczymy poziom do 70%.',
    ],
    do2250: ['do 70%', 'kosztów netto. VAT płacisz z własnych pieniędzy.'],
    do135tys: ['do 40%', 'kosztów netto. VAT płacisz z własnych pieniędzy.'],
  }
  const [poziom, poziomOpis] = poziomy[a.income ?? ''] ?? [
    '40–100%',
    'kosztów netto, zależnie od dochodu. VAT płacisz z własnych pieniędzy.',
  ]

  return {
    ton: a.years === '1do3' || nowe === 'sprawdz' ? 'uwaga' : nowe === 'nie' ? 'czesc' : 'ok',
    tytul:
      nowe === 'nie'
        ? a.years === '1do3'
          ? 'Być może dostaniesz dotację, ale nie na nowy piec'
          : 'Możesz dostać dotację, ale nie na nowy piec'
        : nowe === 'sprawdz'
          ? 'Być może się kwalifikujesz — trzeba sprawdzić piec'
          : a.years === '1do3'
            ? 'Być może się kwalifikujesz — liczy się, skąd masz dom'
            : 'Prawdopodobnie kwalifikujesz się do dotacji',
    poziom,
    poziomOpis,
    punkty,
  }
}
