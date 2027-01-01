import { cpQuiz } from '../data/cp'
import type { CpAnswers } from '../lib/leads'
import { pytaniaDla, zapiszOdpowiedz } from './quizLogic'

/**
 * Odpowiedzi z quizu zapamiętane do zamknięcia karty (sessionStorage). Bez tego po odświeżeniu strony albo
 * powrocie z innej klient zaczynał od pierwszego pytania. Imienia, numeru i miejscowości tu NIE zapisujemy.
 */
const KLUCZ = 'kb_cp_quiz'

export const pusteOdpowiedzi: CpAnswers = {
  owner: null,
  years: null,
  heat: null,
  boiler: null,
  insul: null,
  income: null,
  newsrc: null,
  when: null,
}

export type StanQuizu = { answers: CpAnswers; krok: number }

export function odczytajQuiz(): StanQuizu {
  try {
    const zapis = JSON.parse(sessionStorage.getItem(KLUCZ) ?? 'null')
    if (!zapis || typeof zapis !== 'object') return { answers: pusteOdpowiedzi, krok: 0 }
    // Składamy odpowiedzi od nowa tą samą drogą co przy klikaniu. Nieznane wartości (np. po zmianie quizu) pomijamy.
    const answers = cpQuiz.questions.reduce((a, q) => {
      const v = zapis.answers?.[q.key]
      return q.options.some((o) => o.v === v) ? zapiszOdpowiedz(a, q.key, v) : a
    }, pusteOdpowiedzi)
    const pytania = pytaniaDla(answers)
    const bezOdpowiedzi = pytania.findIndex((q) => !answers[q.key])
    const najdalej = bezOdpowiedzi === -1 ? pytania.length : bezOdpowiedzi
    const krok = Number.isInteger(zapis.krok) ? Math.min(Math.max(0, zapis.krok), najdalej) : 0
    return { answers, krok }
  } catch {
    // np. tryb prywatny bez pamięci przeglądarki — quiz działa, tylko nie pamięta
    return { answers: pusteOdpowiedzi, krok: 0 }
  }
}

export function zapiszQuiz(stan: StanQuizu) {
  try {
    sessionStorage.setItem(KLUCZ, JSON.stringify(stan))
  } catch {
    /* jak wyżej */
  }
}

export function wyczyscQuiz() {
  try {
    sessionStorage.removeItem(KLUCZ)
  } catch {
    /* jak wyżej */
  }
}
