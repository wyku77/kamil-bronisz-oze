import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, CheckCircle2, CircleAlert, Lock, Pencil, XCircle } from 'lucide-react'
import { cpQuiz } from '../data/cp'
import { Reveal } from '../components/ui/Reveal'
import { Honeypot, isBotSubmit } from '../components/ui/Honeypot'
import { SendFailure } from '../components/ui/SendFailure'
import { submitCzystePowietrze, type CpAnswers } from '../lib/leads'
import { pushEvent, track } from '../lib/analytics'
import { pytaniaDla, wynikDla, type Wynik } from './quizLogic'
import { SectionHead, rich } from './ui'

type Props = {
  answers: CpAnswers
  setAnswer: (key: keyof CpAnswers, value: string) => void
}

const ikonaWyniku = {
  ok: { Ikona: CheckCircle2, kolor: 'text-emerald-400' },
  czesc: { Ikona: CircleAlert, kolor: 'text-gold-300' },
  uwaga: { Ikona: CircleAlert, kolor: 'text-gold-300' },
  nie: { Ikona: XCircle, kolor: 'text-amber-400' },
}

function KartaWyniku({ wynik, onPopraw }: { wynik: Wynik; /** Brak = bez przycisku (po wysłaniu poprawki już by nie doszły). */ onPopraw?: () => void }) {
  const { Ikona, kolor } = ikonaWyniku[wynik.ton]
  return (
    <div className="rounded-3xl border border-gold-400/25 bg-gold-400/[0.06] p-5 sm:p-7">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-300">Twój wstępny wynik</p>
      <h3 className="mt-3 flex items-start gap-3 font-display text-xl font-bold leading-snug text-white sm:text-2xl">
        <Ikona className={`mt-0.5 h-6 w-6 shrink-0 sm:mt-1 ${kolor}`} aria-hidden />
        {wynik.tytul}
      </h3>
      {wynik.poziom && (
        <div className="mt-4 rounded-2xl border border-white/10 bg-ink-950/50 px-4 py-3.5">
          <p className="font-display text-3xl font-extrabold text-gradient">{wynik.poziom}</p>
          <p className="mt-1 text-sm leading-relaxed text-white/75">{wynik.poziomOpis}</p>
        </div>
      )}
      <ul className="mt-4 space-y-2.5 text-[15px] leading-relaxed text-white/80">
        {wynik.punkty.map((p) => (
          <li key={p} className="flex items-start gap-3">
            <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" aria-hidden />
            <span>{rich(p)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 space-y-1.5 text-[13px] leading-relaxed text-white/65">
        {wynik.poziom && <p>{cpQuiz.resultExclusion}</p>}
        <p>{cpQuiz.resultNote}</p>
      </div>
      {onPopraw && (
        <button
          type="button"
          onClick={onPopraw}
          className="mt-2 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-gold-300 hover:text-gold-200"
        >
          <Pencil className="h-4 w-4" /> Popraw odpowiedzi
        </button>
      )}
    </div>
  )
}

type FormState = { name: string; phone: string; city: string; consent: boolean }
const initialForm: FormState = { name: '', phone: '', city: '', consent: false }

/**
 * Quiz kwalifikacyjny (#kwalifikacja): jedno pytanie na ekranie → wstępny wynik → formularz oddzwonienia.
 * Pytania i wynik liczy quizLogic.ts. Lead idzie tą samą drogą co dotąd (Make → Telegram, Web3Forms → e-mail).
 */
export function Quiz({ answers, setAnswer }: Props) {
  const pytania = pytaniaDla(answers)
  const [krok, setKrok] = useState(0)
  const koniec = krok >= pytania.length
  const pytanie = pytania[Math.min(krok, pytania.length - 1)]

  const [form, setForm] = useState<FormState>(initialForm)
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [failed, setFailed] = useState(false)
  const reported = useRef(false)
  const ruszyl = useRef(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const naglowekRef = useRef<HTMLHeadingElement>(null)
  const dziekujeRef = useRef<HTMLDivElement>(null)
  const bladRef = useRef<HTMLDivElement>(null)
  const ostatniaZmiana = useRef(0)

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }))

  // Po zmianie pytania: fokus na nowym pytaniu (czytniki ekranu) i — gdy karta uciekła poza ekran — przewinięcie.
  useEffect(() => {
    if (!ruszyl.current) return
    naglowekRef.current?.focus({ preventScroll: true })
    const top = panelRef.current?.getBoundingClientRect().top ?? 0
    if (top < 72 || top > window.innerHeight * 0.5) {
      panelRef.current?.scrollIntoView({ block: 'start' })
    }
  }, [krok])

  // Na telefonie formularz jest pod wynikiem, więc po wysłaniu (albo błędzie) pokazujemy właśnie ten komunikat.
  useEffect(() => {
    if (!sent) return
    dziekujeRef.current?.focus({ preventScroll: true })
    dziekujeRef.current?.scrollIntoView({ block: 'center' })
  }, [sent])
  useEffect(() => {
    if (failed) bladRef.current?.scrollIntoView({ block: 'center' })
  }, [failed])

  // Po ostatniej odpowiedzi jedno zdarzenie do analityki. Bez dochodu — to dane, których tam nie wysyłamy.
  useEffect(() => {
    if (!koniec || reported.current) return
    reported.current = true
    pushEvent('quiz_complete', {
      source: 'czyste-powietrze',
      wlasciciel: answers.owner,
      zrodlo: answers.heat,
      ocieplony: answers.insul,
      nowe_zrodlo: answers.newsrc,
      termin: answers.when,
    })
  }, [koniec]) // eslint-disable-line react-hooks/exhaustive-deps

  // Kolejne pytanie pojawia się w tym samym miejscu, więc podwójne kliknięcie odpowiadałoby też na nie.
  const zaSzybko = () => {
    const teraz = performance.now()
    if (teraz - ostatniaZmiana.current < 450) return true
    ostatniaZmiana.current = teraz
    return false
  }
  const wybierz = (v: string) => {
    if (zaSzybko()) return
    ruszyl.current = true
    setAnswer(pytanie.key, v)
    setKrok((k) => k + 1)
  }
  const cofnij = (do_: number) => {
    if (zaSzybko()) return
    ruszyl.current = true
    setKrok(Math.max(0, do_))
  }

  const send = async () => {
    setSending(true)
    const res = await submitCzystePowietrze({
      name: form.name.trim(),
      phone: form.phone.trim(),
      voivodeship: cpQuiz.voivodeship,
      city: form.city.trim(),
      answers,
      source: 'czyste-powietrze',
    })
    setSending(false)
    if (res.ok) {
      track.leadSubmit({
        source: 'czyste-powietrze',
        voivodeship: cpQuiz.voivodeship,
        city: form.city.trim(),
        zrodlo: answers.heat,
        nowe_zrodlo: answers.newsrc,
        termin: answers.when,
      })
      setFailed(false)
      setSent(true)
    } else {
      track.leadError('czyste-powietrze')
      setFailed(true)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (isBotSubmit(e.target)) return setSent(true)
    if (!form.name.trim()) return setError('Podaj imię — bez niego nie wyślę formularza.')
    if (form.phone.replace(/\D/g, '').length < 9) return setError('Podaj poprawny numer telefonu.')
    if (!form.city.trim()) return setError('Podaj miejscowość.')
    if (!form.consent) return setError('Zaznacz zgodę, żebym mógł oddzwonić.')
    setError(null)
    await send()
  }

  const wynik = koniec ? wynikDla(answers) : null
  const odmowa = wynik?.ton === 'nie'

  return (
    <section id="kwalifikacja" className="section relative overflow-hidden bg-ink-900">
      <div className="pointer-events-none absolute inset-0 bg-mesh-gold opacity-50" />

      <div className="container-px relative">
        <SectionHead eyebrow={cpQuiz.eyebrow} title={cpQuiz.title}>
          {/* Na telefonie bez opisu: przycisk „Sprawdź" ma od razu pokazać pytanie, a nie sam nagłówek */}
          <span className="max-sm:hidden">{cpQuiz.lead}</span>
        </SectionHead>

        <div ref={panelRef} className="mt-6 sm:mt-10">
          {!wynik ? (
            <Reveal className="card p-5 sm:p-8">
              <div className="flex min-h-[44px] items-center justify-between gap-4">
                <p className="text-sm font-semibold text-white/70">
                  Pytanie {krok + 1} z {pytania.length}
                </p>
                {krok > 0 && (
                  <button
                    type="button"
                    onClick={() => cofnij(krok - 1)}
                    className="-mr-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-gold-300 hover:text-gold-200"
                  >
                    <ArrowLeft className="h-4 w-4" /> Wstecz
                  </button>
                )}
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-gold-300 to-gold-500 transition-all duration-500"
                  style={{ width: `${Math.max(6, (krok / pytania.length) * 100)}%` }}
                />
              </div>

              <div className="mt-6 grid gap-5 lg:min-h-[205px] lg:grid-cols-[0.8fr_1.2fr] lg:gap-10">
                <div>
                  <h3
                    ref={naglowekRef}
                    tabIndex={-1}
                    className="font-display text-xl font-bold leading-snug text-white outline-none sm:text-2xl"
                  >
                    {pytanie.label}
                  </h3>
                  {pytanie.hint && <p className="mt-2 text-[15px] leading-relaxed text-white/65">{pytanie.hint}</p>}
                </div>
                <div role="group" aria-label={pytanie.label} className="grid content-start gap-2.5 sm:grid-cols-2">
                  {/* Podświetlenie tylko przy myszy: na telefonie zostawało pod palcem i nowe pytanie wyglądało na już zaznaczone */}
                  {pytanie.options.map((o) => {
                    const active = answers[pytanie.key] === o.v
                    return (
                      <button
                        key={o.v}
                        type="button"
                        aria-pressed={active}
                        onClick={() => wybierz(o.v)}
                        className={`min-h-[56px] rounded-2xl border px-4 py-3 text-left text-[15px] font-semibold transition-colors ${
                          active
                            ? 'border-gold-400 bg-gold-400/15 text-white'
                            : 'border-white/15 bg-white/[0.03] text-white/90 [@media(hover:hover)]:hover:border-gold-400/50 [@media(hover:hover)]:hover:bg-gold-400/10'
                        }`}
                      >
                        {o.label}
                        {o.sub && <span className="mt-0.5 block text-[13px] font-normal text-white/65">{o.sub}</span>}
                      </button>
                    )
                  })}
                </div>
              </div>
              <p className="mt-5 text-sm text-white/60">{cpQuiz.startNote}</p>
            </Reveal>
          ) : (
            <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-8">
              <div ref={naglowekRef} tabIndex={-1} className="outline-none" aria-live="polite">
                <KartaWyniku wynik={wynik} onPopraw={sent ? undefined : () => cofnij(0)} />
              </div>

              <div className="rounded-3xl border border-white/10 bg-ink-950/70 p-5 shadow-2xl backdrop-blur-sm sm:p-7">
                {sent ? (
                  <div ref={dziekujeRef} tabIndex={-1} className="py-6 text-center outline-none">
                    <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gold-400/20 text-gold-300">
                      <CheckCircle2 className="h-8 w-8" />
                    </span>
                    <p className="mt-4 font-display text-2xl font-bold text-white">{cpQuiz.thanksTitle}</p>
                    <p className="mx-auto mt-2 max-w-sm text-white/65">{odmowa ? cpQuiz.thanksCheck : cpQuiz.thanks}</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    <Honeypot />
                    <div>
                      <p className="font-display text-lg font-bold text-white">{odmowa ? cpQuiz.formTitleCheck : cpQuiz.formTitle}</p>
                      <p className="mt-1 text-sm text-white/60">{cpQuiz.formSub}</p>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="q-name" className="field-label">
                          Imię*
                        </label>
                        <input
                          id="q-name"
                          type="text"
                          autoComplete="given-name"
                          className="field"
                          placeholder="Jan"
                          value={form.name}
                          onChange={(e) => set('name', e.target.value)}
                        />
                      </div>
                      <div>
                        <label htmlFor="q-phone" className="field-label">
                          Telefon*
                        </label>
                        <input
                          id="q-phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          className="field"
                          placeholder="600 100 200"
                          value={form.phone}
                          onChange={(e) => set('phone', e.target.value)}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="q-city" className="field-label">
                          Miejscowość*
                        </label>
                        <input
                          id="q-city"
                          type="text"
                          autoComplete="address-level2"
                          className="field"
                          placeholder="np. Świdnik"
                          value={form.city}
                          onChange={(e) => set('city', e.target.value)}
                        />
                      </div>
                    </div>

                    <label className="flex items-start gap-3 text-xs leading-relaxed text-white/70">
                      <input
                        type="checkbox"
                        className="mt-0.5 h-5 w-5 shrink-0 rounded border-white/30 bg-transparent text-gold-500 focus:ring-gold-400"
                        checked={form.consent}
                        onChange={(e) => set('consent', e.target.checked)}
                      />
                      <span>
                        Wyrażam zgodę na kontakt telefoniczny i przetwarzanie moich danych, w tym odpowiedzi z quizu, w
                        celu przygotowania oferty, zgodnie z{' '}
                        <a href="polityka-prywatnosci.html" className="text-gold-300 underline">
                          polityką prywatności
                        </a>
                        .*
                      </span>
                    </label>

                    {error && (
                      <p role="alert" className="rounded-lg bg-red-500/15 px-3 py-2 text-sm font-medium text-red-300">
                        {error}
                      </p>
                    )}
                    {failed && !error && (
                      <div ref={bladRef}>
                        <SendFailure source="czyste-powietrze" onRetry={send} retrying={sending} />
                      </div>
                    )}

                    <button type="submit" disabled={sending} className="btn-primary w-full disabled:opacity-60">
                      {sending ? 'Wysyłam…' : cpQuiz.submit}
                    </button>
                    <p className="flex items-center justify-center gap-1.5 text-center text-xs text-white/60">
                      <Lock className="h-3.5 w-3.5 shrink-0 text-gold-300/80" />
                      {cpQuiz.note.replace('🔒 ', '')}
                    </p>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
