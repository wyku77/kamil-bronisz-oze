/**
 * Treść podstrony Czyste Powietrze (czyste-powietrze.html → src/cp/).
 * Zasady programu: wersja obowiązująca od 20.07.2026 i zmiany od 1.01.2027 (czystepowietrze.gov.pl).
 * FAQ musi zgadzać się z danymi strukturalnymi FAQPage w czyste-powietrze.html (<head>).
 */

// Sekcja otwierająca: PRAWDZIWA realizacja (r6) — tylko kadr i skalowanie, bez AI.
// Eksport: grafiki-ai/cp-grafiki/hero-realizacja-2026.mjs
import heroPo960 from '../assets/grafiki/cp/hero-realizacja-po-960.webp'
import heroPo1200 from '../assets/grafiki/cp/hero-realizacja-po-1200.webp'
import heroPo1440 from '../assets/grafiki/cp/hero-realizacja-po-1440.webp'
import heroPo2000 from '../assets/grafiki/cp/hero-realizacja-po-2000.webp'
import heroPrzed240 from '../assets/grafiki/cp/hero-realizacja-przed-240.webp'
import heroPrzed400 from '../assets/grafiki/cp/hero-realizacja-przed-400.webp'

// Logotypy producentów — białe + kolorowe (.webp w 2× rozmiaru na ekranie; .png obok to większe źródła)
import pPanasonic from '../assets/producenci/biale/panasonic.webp'
import pMidea from '../assets/producenci/biale/midea.webp'
import pFerroli from '../assets/producenci/biale/ferroli.webp'
import pPereko from '../assets/producenci/biale/pereko.webp'
import pKfa from '../assets/producenci/biale/kfa-armatura.webp'
import pWalendowscy from '../assets/producenci/biale/walendowscy.webp'
import pPanasonicK from '../assets/producenci/kolor/panasonic.webp'
import pMideaK from '../assets/producenci/kolor/midea.webp'
import pFerroliK from '../assets/producenci/kolor/ferroli.webp'
import pPerekoK from '../assets/producenci/kolor/pereko.webp'
import pKfaK from '../assets/producenci/kolor/kfa-armatura.webp'
import pWalendowscyK from '../assets/producenci/kolor/walendowscy.webp'

import { site } from './content'
import type { CpAnswers } from '../lib/leads'

/** Grafiki z public/grafiki-czyste-powietrze/ (ścieżki względne — strona leży w katalogu głównym). */
const g = (plik: string) => `grafiki-czyste-powietrze/${plik}`

const whatsappCp =
  'Dzień dobry, chcę zapytać o dotację Czyste Powietrze (wymiana pieca / termomodernizacja). Proszę o kontakt.'

/** Na tej podstronie przyciski WhatsApp otwierają wiadomość o dotacji zamiast o magazynie energii. */
export function ustawWhatsappCp() {
  site.whatsappText = whatsappCp
}

export const cpNav = {
  items: [
    { label: 'Realizacje', href: '#realizacje' },
    { label: 'Co dofinansują', href: '#finansowanie' },
    { label: 'Poziomy dotacji', href: '#poziomy' },
    { label: 'FAQ', href: '#faq' },
    { label: 'Kontakt', href: '#kontakt' },
  ],
  mobileItems: [
    { label: 'Sprawdź, czy się łapiesz', href: '#quiz' },
    { label: 'Realizacje', href: '#realizacje' },
    { label: 'Co możesz sfinansować', href: '#finansowanie' },
    { label: 'Na co wymienić piec', href: '#zrodla' },
    { label: 'Poziomy dotacji', href: '#poziomy' },
    { label: 'Najczęstsze pytania', href: '#faq' },
    { label: 'Kontakt', href: '#kontakt' },
  ],
}

export const cpHero = {
  badge: 'Czyste Powietrze 2027 · całe woj. lubelskie',
  badgeShort: 'Czyste Powietrze 2027',
  // Nagłówek bez zmian względem dawnej podstrony
  title: 'Program',
  titleAccent: 'Czyste Powietrze',
  titleEnd: '— wymiana starego pieca i termomodernizacja z dofinansowaniem',
  subtitle:
    'Prowadzę Cię przez formalności krok po kroku — od audytu po wypłatę dotacji. Sprawdź w minutę, czy się kwalifikujesz.',
  primaryCta: 'Sprawdź, czy się kwalifikujesz',
  trust: ['Całe województwo lubelskie', 'Formalności krok po kroku', 'Łączę z PV i magazynem energii'],
  person: {
    note: 'oddzwaniam osobiście',
    company: 'Doradzam w wyborze sprzętu, prace wykonuje Begolden',
  },
  image: {
    src: heroPo1440,
    srcSet: `${heroPo960} 960w, ${heroPo1200} 1200w, ${heroPo1440} 1440w, ${heroPo2000} 2000w`,
    alt: 'Prawdziwa realizacja z województwa lubelskiego: dom po dociepleniu i nowej elewacji z brązowym pasem',
  },
  before: {
    src: heroPrzed240,
    srcSet: `${heroPrzed240} 240w, ${heroPrzed400} 400w`,
    alt: 'Ten sam dom przed termomodernizacją: stara elewacja z płytek',
  },
  stats: [
    { value: 100, prefix: '40–', suffix: '%', label: 'kosztów netto, zależnie od dochodu' },
    { value: 1, suffix: ' min', label: 'i znasz wstępny wynik' },
    { value: 5, suffix: ' lat', label: 'doświadczenia w branży OZE' },
    { value: 1380, suffix: '', label: 'opinii Google firmy Begolden · 4,9 ★' },
  ],
  // Dłuższy opis programu — przeniesiony z pierwszego ekranu do sekcji „Co możesz sfinansować"
  programText:
    'Czyste Powietrze to rządowy program dla właścicieli i współwłaścicieli domów jednorodzinnych. Dopłaca do wymiany starego „kopciucha” na **pompę ciepła, piec na pellet lub piec zgazowujący drewno**, a także do ocieplenia, okien, drzwi i wentylacji.',
}

export const cpProducers = {
  label: 'Dobieram sprawdzony sprzęt renomowanych producentów',
  items: [
    { src: pPanasonic, color: pPanasonicK, alt: 'Panasonic', h: 20, w: 131 },
    { src: pMidea, color: pMideaK, alt: 'Midea', h: 30, w: 74 },
    { src: pFerroli, color: pFerroliK, alt: 'Ferroli', h: 30, w: 61 },
    { src: pPereko, color: pPerekoK, alt: 'Pereko', h: 19, w: 120 },
    { src: pKfa, color: pKfaK, alt: 'KFA Armatura', h: 26, w: 93 },
    { src: pWalendowscy, color: pWalendowscyK, alt: 'Walendowscy', h: 36, w: 44 },
  ],
}

// --- Quiz kwalifikacyjny (#kwalifikacja). Wartości `v` trafiają do leada — nie zmieniaj ich. ---
// Które pytania zobaczy klient i jaki dostanie wynik: src/cp/quizLogic.ts.
export type CpQuestion = {
  key: Exclude<keyof CpAnswers, 'owner'>
  label: string
  hint: string
  /** Krótsza podpowiedź na telefon, gdy pełna spychała odpowiedzi pod dolny pasek. */
  hintShort?: string
  options: { v: string; label: string; sub?: string }[]
}

export const cpQuiz = {
  eyebrow: 'Sprawdź w minutę',
  title: 'Czy łapiesz się na Czyste Powietrze?',
  lead: 'Kilka krótkich pytań i od razu widzisz wstępny wynik: na co możesz dostać dotację i do ilu procent.',
  startNote: 'Bezpłatnie i bez zobowiązań. Wynik zobaczysz bez podawania numeru.',
  questions: [
    {
      // „nie" ustawia w leadzie pole „wlasciciel" na „nie", każda inna odpowiedź na „tak" (CpApp.tsx)
      key: 'years',
      label: 'Od ilu lat jesteś właścicielem domu jednorodzinnego?',
      hint: 'Współwłasność też się liczy.',
      options: [
        { v: '3plus', label: '3 lata lub dłużej' },
        { v: '1do3', label: 'Od roku do 3 lat' },
        { v: 'ponizej1', label: 'Krócej niż rok' },
        { v: 'spadek', label: 'Mam go ze spadku lub zasiedzenia' },
        { v: 'nie', label: 'Nie jestem właścicielem' },
      ],
    },
    {
      key: 'heat',
      label: 'Czym teraz ogrzewasz dom?',
      hint: '',
      options: [
        { v: 'wegiel', label: 'Piec na węgiel' },
        { v: 'drewno', label: 'Piec lub kominek na drewno' },
        { v: 'gaz', label: 'Piec gazowy' },
        { v: 'elektr', label: 'Ogrzewanie elektryczne' },
        { v: 'inne', label: 'Inne' },
      ],
    },
    {
      // Tylko przy węglu i drewnie
      key: 'boiler',
      label: 'Jaką klasę ma ten piec?',
      hint: 'Klasa jest na tabliczce znamionowej. Stare piece i zwykłe kominki zwykle jej nie mają.',
      options: [
        { v: 'ponizej5', label: 'Bez klasy albo poniżej 5 klasy' },
        { v: 'klasa5', label: '5 klasa albo ekoprojekt' },
        { v: 'niewiem', label: 'Nie wiem' },
      ],
    },
    {
      key: 'insul',
      label: 'Czy Twój dom jest już ocieplony?',
      hint: '',
      options: [
        { v: 'tak', label: 'Tak' },
        { v: 'czesc', label: 'Częściowo' },
        { v: 'nie', label: 'Nie' },
      ],
    },
    {
      key: 'income',
      label: 'Jaki jest średni miesięczny dochód „na rękę” na osobę w Twoim domu?',
      hint: 'Od dochodu zależy poziom dotacji. Nie masz pewności? Wybierz „Nie wiem”, ustalimy to razem.',
      hintShort: 'Od dochodu zależy poziom dotacji.',
      options: [
        { v: 'do1300', label: 'Do 1\u00a0300\u00a0zł', sub: 'do 1\u00a0800\u00a0zł, gdy mieszka jedna osoba' },
        { v: 'do2250', label: 'Do 2\u00a0250\u00a0zł', sub: 'do 3\u00a0150\u00a0zł, gdy mieszka jedna osoba' },
        { v: 'do135tys', label: 'Więcej', sub: 'ale w rocznym PIT mam do 135\u00a0000\u00a0zł dochodu' },
        { v: 'ponad135tys', label: 'Więcej', sub: 'i w rocznym PIT mam ponad 135\u00a0000\u00a0zł dochodu' },
        { v: 'niewiem', label: 'Nie wiem albo wolę nie podawać' },
      ],
    },
    {
      // Nie pytamy, gdy dotacja na nowe źródło ciepła nie przysługuje (gaz, prąd, 5 klasa)
      key: 'newsrc',
      label: 'Jakie nowe źródło ciepła Cię interesuje?',
      hint: '',
      options: [
        { v: 'pompa', label: 'Pompa ciepła' },
        { v: 'pellet', label: 'Piec peletowy' },
        { v: 'zgaz', label: 'Piec zgazowujący drewno' },
        { v: 'niewiem', label: 'Nie wiem — doradź' },
      ],
    },
    {
      key: 'when',
      label: 'Kiedy planujesz prace?',
      hint: '',
      options: [
        { v: 'asap', label: 'Jak najszybciej' },
        { v: 'do3m', label: 'Do 3 miesięcy' },
        { v: 'do12m', label: '3–12 miesięcy' },
        { v: 'rozeznaje', label: 'Na razie się rozeznaję' },
      ],
    },
  ] as CpQuestion[],
  /** Strona dotyczy tylko woj. lubelskiego, więc formularz o nie nie pyta — wpisujemy je do leada. */
  voivodeship: 'lubelskie',
  resultNote: 'To wynik wstępny. O dotacji decyduje wojewódzki fundusz na podstawie audytu i dokumentów.',
  /** Dopisek przy wyniku z poziomem dotacji. */
  resultExclusion: 'Program nie obejmuje domów, dla których wniosek o pozwolenie na budowę złożono po 31 grudnia 2020 r.',
  formTitle: 'Zostaw numer — oddzwonię i policzę Twoją dotację.',
  /** Gdy wynik jest odmowny (brak własności, za wcześnie, za wysoki dochód), nie obiecujemy liczenia dotacji. */
  formTitleCheck: 'Zostaw numer — oddzwonię i sprawdzę Twoją sytuację.',
  formSub: 'Bez zobowiązań. Krótka, konkretna rozmowa.',
  submit: 'Poproszę o telefon',
  note: '🔒 Dane bezpieczne, zgodnie z RODO · oddzwaniam osobiście',
  thanksTitle: 'Dziękuję! 📞',
  thanks: 'Mam Twój numer — oddzwonię i sprawdzimy Twój poziom dofinansowania w Czyste Powietrze. Do usłyszenia!',
  thanksCheck: 'Mam Twój numer — oddzwonię i powiem wprost, czy i jak możesz skorzystać z programu. Do usłyszenia!',
}

export const cpFinancing = {
  eyebrow: 'Zakres dotacji',
  title: 'Co możesz sfinansować',
  lead: 'Dotacja liczy się od kosztów netto, więc VAT płacisz z własnych pieniędzy. Zakres prac musi wynikać z audytu energetycznego.',
  items: [
    { img: g('ikona-zrodlo-ciepla.webp'), title: 'Nowe źródło ciepła', text: 'Pompa ciepła, piec na pellet lub piec zgazowujący drewno, w miejsce starego pieca poniżej 5 klasy.' },
    { img: g('ikona-ocieplenie.webp'), title: 'Ocieplenie domu', text: 'Ściany, dach, stropy i podłogi. Mniej energii na ogrzewanie.' },
    { img: g('ikona-okna-drzwi.webp'), title: 'Okna, drzwi i bramy', text: 'Wymiana okien, drzwi i bram garażowych na energooszczędne.' },
    { img: g('ikona-wentylacja.webp'), title: 'Wentylacja z rekuperacją', text: 'Odzysk ciepła z powietrza i świeże powietrze bez otwierania okien.' },
    { img: g('ikona-co-cwu.webp'), title: 'Instalacja c.o. i c.w.u.', text: 'Modernizacja instalacji grzewczej i ciepłej wody.' },
    { img: g('ikona-audyt.webp'), title: 'Audyt energetyczny', text: 'Obowiązkowy. To z niego wynika zakres prac, a jego koszt też można objąć dotacją.' },
  ],
}

export const cpSources = {
  eyebrow: 'Wymiana pieca',
  title: 'Na co wymienić stary piec?',
  lead: 'Nie ma jednej dobrej drogi. Doradzam w wyborze sprzętu pod Twój dom, budżet i dostęp do paliwa.',
  items: [
    {
      img: g('zrodlo-pompa-ciepla.webp'),
      alt: 'Pompa ciepła powietrzna — jednostka zewnętrzna (ilustracja poglądowa)',
      title: 'Pompa ciepła',
      for: 'Dla ceniących wygodę',
      plus: ['Bezobsługowa, bez komina i paliwa', 'Dobrze współpracuje z fotowoltaiką'],
      warn: ['Wyższy koszt na start, ale też wyższa dotacja'],
    },
    {
      img: g('zrodlo-piec-peletowy.webp'),
      alt: 'Piec peletowy z zasobnikiem na pellet (ilustracja poglądowa)',
      title: 'Piec peletowy',
      for: 'Dla chcących „klasyczne” ciepło',
      plus: ['Niższy koszt inwestycji', 'Automatyczny podajnik paliwa'],
      warn: ['Trzeba dokupywać pellet i czyścić piec'],
    },
    {
      img: g('zrodlo-piec-zgazowujacy.webp'),
      alt: 'Piec zgazowujący drewno z drewnem opałowym (ilustracja poglądowa)',
      title: 'Piec zgazowujący drewno',
      for: 'Dla mających tanie drewno',
      plus: ['Tanie paliwo, wysoka sprawność', 'Niezależność od cen gazu'],
      warn: ['Wymaga bufora ciepła i ręcznego załadunku'],
    },
  ],
  band: {
    title: 'Nie wiesz, co wybrać?',
    text: 'Porównam koszty dla Twojego domu. Bezpłatnie i bez zobowiązań.',
    button: 'Sprawdź dotację',
  },
}

/** Progi i poziomy wg programu obowiązującego od 20.07.2026 (czystepowietrze.gov.pl, dokumenty obowiązujące). */
export const cpLevels = {
  eyebrow: 'Poziomy dotacji',
  title: 'Ile dostaniesz? Zależy od dochodu',
  lead: 'Dotacja pokrywa **40–100% kosztów netto**, w granicach limitów kwotowych programu. VAT płacisz z własnych pieniędzy.',
  columns: ['Poziom', 'Dochód', 'Dotacja'],
  rows: [
    { img: g('ikona-poziom-podstawowy.webp'), tag: 'Podstawowy', income: 'do 135\u00a0000\u00a0zł rocznie', extra: 'dochód z PIT osoby, która składa wniosek', amt: 'do 40%' },
    { img: g('ikona-poziom-podwyzszony.webp'), tag: 'Podwyższony', income: 'do 2\u00a0250\u00a0zł „na rękę” na osobę miesięcznie', extra: 'do 3\u00a0150\u00a0zł, gdy mieszka jedna osoba', amt: 'do 70%' },
    { img: g('ikona-poziom-najwyzszy.webp'), tag: 'Najwyższy', income: 'do 1\u00a0300\u00a0zł „na rękę” na osobę miesięcznie', extra: 'do 1\u00a0800\u00a0zł, gdy mieszka jedna osoba; tylko domy, które potrzebują na ogrzewanie ponad 140 kWh/m² rocznie', amt: 'do 100%' },
  ],
  note: 'Zasady od 20 lipca 2026 r. Dochód na osobę potwierdza zaświadczenie z gminy. Przed wnioskiem sprawdzam, czy nic się nie zmieniło, i **liczę konkretną kwotę w złotówkach** dla Twojego zakresu prac.',
  deadline: {
    title: 'Nabór trwa cały czas',
    text: 'Wniosek możesz złożyć w dowolnym momencie, a umowy są podpisywane **do 31 grudnia 2030 r.** Zacznij od audytu, bo bez niego wniosku nie złożysz.',
  },
}

export const cpProcess = {
  eyebrow: 'Współpraca',
  title: 'Jak wygląda współpraca — krok po kroku',
  lead: 'Prowadzę Cię przez formalności krok po kroku, Ty podpisujesz i decydujesz.',
  steps: [
    { img: g('ikona-krok-analiza.webp'), title: 'Analiza kwalifikacji', text: 'Sprawdzam dochód, własność i obecny piec. Mówię wprost, na co możesz liczyć.' },
    { img: g('ikona-audyt.webp'), title: 'Audyt energetyczny', text: 'Obowiązkowy. Robi go uprawniony audytor, a zakres prac musi z niego wynikać.' },
    { img: g('ikona-krok-dobor.webp'), title: 'Wybór sprzętu i zakresu', text: 'Doradzam źródło ciepła i prace, które pasują do audytu, domu i budżetu.' },
    { img: g('ikona-krok-wniosek.webp'), title: 'Wniosek i dokumenty', text: 'Przechodzimy przez nie razem. Nic nie dzieje się bez Twojego podpisu.' },
    { img: g('ikona-krok-realizacja.webp'), title: 'Realizacja', text: 'Montaż i pozostałe prace wykonuje Begolden.' },
    { img: g('ikona-krok-rozliczenie.webp'), title: 'Rozliczenie dotacji', text: 'Pomagam rozliczyć prace i pilnuję wypłaty. Mogę też dołożyć PV i magazyn energii.' },
  ],
}

export type Realizacja = {
  id: string
  title: string
  meta: string
  before: { src: string; srcSet?: string; alt: string; label?: string }
  after: { src: string; srcSet: string; alt: string }
}

const rz = (n: number, beforeAlt: string, afterAlt: string, title: string, meta: string): Realizacja => {
  const p = (s: string, w: number) => `realizacje-czyste-powietrze/r${n}-${s}-${w}.webp`
  return {
    id: `r${n}`,
    title,
    meta,
    before: { src: p('przed', 1200), srcSet: `${p('przed', 800)} 800w, ${p('przed', 1200)} 1200w`, alt: beforeAlt },
    after: { src: p('po', 1200), srcSet: `${p('po', 800)} 800w, ${p('po', 1200)} 1200w`, alt: afterAlt },
  }
}

export const cpRealizacje = {
  eyebrow: 'Realizacje',
  title: 'Realizacje — przed i po',
  lead: 'Prawdziwe zdjęcia z domów klientów z województwa lubelskiego. Przełącz **Przed / Po** albo przewiń w bok, żeby zobaczyć kolejne realizacje.',
  googleNote: 'Docieplenia i wymiany pieców wykonuje firma Begolden — tu zobaczysz jej oceny.',
  items: [
    rz(6, 'Dom z zielonym dachem przed dociepleniem: elewacja z płytek, zima', 'Dom z zielonym dachem po dociepleniu: biała elewacja z brązowym pasem', 'Dom z zielonym dachem', 'Docieplenie i elewacja z dekoracyjnym pasem'),
    rz(4, 'Dom z cegły przed dociepleniem: elewacja frontowa', 'Dom z cegły po dociepleniu: gładka, biała elewacja frontowa', 'Dom z cegły — front', 'Docieplenie ścian i nowa elewacja'),
    rz(5, 'Dom z cegły przed dociepleniem: ściana szczytowa i zadaszenie wejścia', 'Ten sam dom z cegły po dociepleniu: ściana szczytowa i zadaszenie wejścia', 'Dom z cegły — strona wejścia', 'Ten sam dom, widok na szczyt i zadaszenie'),
    rz(3, 'Dom z poddaszem przed termomodernizacją: elewacja z płytek', 'Dom z poddaszem po dociepleniu: biała elewacja z brązowym cokołem', 'Dom z poddaszem', 'Docieplenie, nowa elewacja i cokół'),
    rz(2, 'Dom z balkonem przed termomodernizacją: zniszczona, odpadająca elewacja', 'Dom z balkonem po dociepleniu: nowa, biała elewacja', 'Dom z balkonem', 'Docieplenie ścian i nowa elewacja'),
    {
      // Zdjęcie „w trakcie" istnieje tylko w 800 px
      ...rz(1, '', 'Ten sam dom po remoncie: nowy dach z blachodachówki, docieplone i otynkowane ściany', 'Stary dom drewniany', 'Nowy dach, docieplenie ścian i elewacja'),
      before: {
        src: 'realizacje-czyste-powietrze/r1-przed-800.webp',
        alt: 'Stary dom drewniany w trakcie prac: nowa więźba i membrana dachowa, widok z drona',
        label: 'W trakcie',
      },
    },
  ] as Realizacja[],
}

export const cpAbout = {
  eyebrow: 'Kto Ci pomoże',
  role: 'Konsultant energetyczny · 5 lat w branży OZE',
  paragraphs: [
    'Od **5 lat** doradzam właścicielom domów w fotowoltaice, magazynach energii i wymianie źródła ciepła. Przeprowadziłem przez to dziesiątki rodzin z **całego województwa lubelskiego**.',
    'Tłumaczę opcje prostym językiem i mówię wprost, co Ci się należy, a co nie. Bez sprzedażowej presji.',
  ],
  proof: 'Realizacje OZE — całe województwo lubelskie',
  why: [
    { img: g('ikona-niezaleznosc.webp'), title: 'Doradzam w wyborze sprzętu', text: 'Pod Twój dom i budżet, a nie pod jedną markę. Prace wykonuje Begolden.' },
    { img: g('ikona-formalnosci.webp'), title: 'Formalności krok po kroku', text: 'Prowadzę Cię przez wniosek i dokumenty, Ty podpisujesz i decydujesz.' },
    { img: g('ikona-wspolpraca.webp'), title: 'Zostaję do wypłaty', text: 'Nie znikam po podpisie. Pilnuję terminów i rozliczenia dotacji.' },
    { img: g('ikona-laczenie-dotacji.webp'), title: 'Łączę dotacje', text: 'Planuję Czyste Powietrze razem z fotowoltaiką i magazynem energii.' },
  ],
}

export const cpFaq = {
  eyebrow: 'FAQ',
  title: 'Najczęstsze pytania',
  lead: 'Krótko o zasadach programu. Nie ma tu Twojego pytania? Zadzwoń albo zostaw numer — wyjaśnię Twój przypadek.',
  items: [
    { q: 'Kto może skorzystać?', a: 'Właściciel lub współwłaściciel domu jednorodzinnego albo wydzielonego w nim lokalu z księgą wieczystą, zwykle od co najmniej 3 lat. Przy spadku i zasiedzeniu nie ma minimalnego okresu. Rok wystarczy, jeśli masz co najmniej połowę domu z zakupu albo z darowizny lub dożywocia od rodziców czy dziadków. Program nie obejmuje domów, dla których wniosek o pozwolenie na budowę złożono po 31 grudnia 2020 r.' },
    { q: 'Ile wynosi dotacja?', a: 'Od 40 do 100% kosztów netto, zależnie od dochodu i w granicach limitów kwotowych programu. Poziom podstawowy to do 40%, podwyższony do 70%, a najwyższy do 100%. VAT płacisz z własnych pieniędzy na każdym poziomie.' },
    { q: 'Czy audyt energetyczny jest obowiązkowy?', a: 'Tak, na każdym poziomie dotacji. Audyt robi się przed złożeniem wniosku i przed rozpoczęciem prac, a zakres prac musi z niego wynikać. Koszt audytu też można objąć dotacją.' },
    { q: 'Czy mogę dostać pieniądze z góry?', a: 'Tak, ale tylko na poziomie podwyższonym i najwyższym. Zaliczka wynosi do 35% dotacji i dostaniesz ją wyłącznie przez operatora programu, czyli gminę lub wojewódzki fundusz. Na poziomie podstawowym pieniądze wracają do Ciebie po rozliczeniu prac.' },
    { q: 'Kiedy potrzebny jest operator programu?', a: 'Przy zaliczce i na najwyższym poziomie dotacji. Wniosek składa się wtedy z pomocą operatora, czyli gminy lub wojewódzkiego funduszu, a ta pomoc jest bezpłatna. Ja doradzam w wyborze sprzętu i zakresu prac oraz pomagam przygotować dokumenty.' },
    { q: 'Najpierw wniosek czy wymiana pieca?', a: 'Najbezpieczniej w tej kolejności: audyt, wniosek, a dopiero potem prace. Możesz zacząć wcześniej, ale audyt musi powstać przed pracami, a pierwsza faktura może być wystawiona najwyżej 6 miesięcy przed złożeniem wniosku.' },
    { q: 'Mam piec gazowy — czy się łapię?', a: 'Na nowe źródło ciepła nie. Możesz za to dostać dotację na ocieplenie, okna, drzwi, bramy garażowe i rekuperację. Tak samo jest przy ogrzewaniu elektrycznym i kotle 5 klasy.' },
    { q: 'Czy stary piec trzeba zlikwidować?', a: 'Tak. Jeśli bierzesz dotację na nowe źródło ciepła, stary piec musi zostać trwale wyłączony z użytku i trzeba to udokumentować. Powiem Ci, jaki dokument będzie potrzebny.' },
    { q: 'Czy dostanę dotację na ogrzewanie elektryczne?', a: 'Od 1 stycznia 2027 r. nie. Program nie dopłaca już do kotłów elektrycznych, mat ani grzejników na prąd. Wyjątkiem jest pompa ciepła.' },
    { q: 'Co to jest lista ZUM?', a: 'To oficjalna lista zielonych urządzeń i materiałów. Pompa ciepła, kocioł na pellet i kocioł zgazowujący drewno muszą być na niej w dniu wystawienia faktury, inaczej nie dostaniesz na nie dotacji. Sprawdzam to przed zamówieniem sprzętu.' },
    { q: 'Ile czeka się na wypłatę?', a: 'Czas zależy od kompletności dokumentów i etapu programu. Pilnuję terminów i statusu wniosku, żeby nie było przestojów.' },
    { q: 'Czy łączę to z dotacją na magazyn / PV?', a: 'Tak — Czyste Powietrze, dotacja na magazyn energii i fotowoltaika to różne programy; planuję je tak, by się uzupełniały i maksymalnie obniżyły rachunki.' },
    { q: 'Jakich dokumentów potrzebuję?', a: 'Najczęściej: potwierdzenie własności domu, dokumenty o dochodzie, audyt energetyczny i informacja o obecnym źródle ciepła. Dokładną listę przygotuję pod Twój przypadek i przejdę ją z Tobą krok po kroku.' },
    { q: 'W jakich miastach działasz?', a: 'Obsługuję całe województwo lubelskie — m.in. Lublin, Świdnik, Lubartów, Łęczna, Parczew, Puławy, Opole Lubelskie i Kraśnik. Dojeżdżam do klienta, a wstępną analizę mogę też wykonać zdalnie.' },
  ],
}

export const cpContact = {
  eyebrow: 'Kontakt • bezpłatnie',
  title: 'Sprawdź, czy łapiesz się na Czyste Powietrze',
  lead: 'Bezpłatna analiza: sprawdzę Twój poziom dotacji i powiem wprost, na co możesz liczyć.',
  formTitle: 'Zostaw numer — oddzwonię i policzę Twoją dotację',
  whenLabel: 'Kiedy planujesz prace?',
  submit: 'Zostaw numer — oddzwonię',
  note: '🔒 Dane bezpieczne, zgodnie z RODO · oddzwaniam osobiście',
  thanks: 'Mam Twój numer — oddzwonię i sprawdzimy Twój poziom dofinansowania w Czyste Powietrze. W pilnej sprawie zadzwoń pod',
  /** Zamiast formularza, gdy klient zostawił już numer w quizie */
  knownTitle: 'Mam już Twój numer',
}

export const cpFooter = {
  about:
    'Pomagam przejść przez program Czyste Powietrze — od audytu, przez wniosek, po wypłatę dotacji — i łączę go z fotowoltaiką oraz magazynem energii.',
  disclaimer: 'Informacje mają charakter ogólny i nie stanowią porady; aktualne warunki programu określa NFOŚiGW.',
}
