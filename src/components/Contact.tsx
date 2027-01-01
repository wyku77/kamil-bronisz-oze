import { useEffect, useRef, useState, type FormEvent } from 'react'
import { CheckCircle2, Mail, MessageCircle, Phone, Star } from 'lucide-react'
import { site, about, googleReviews, leadMagnet, leadMicrocopy, leadTimeframe } from '../data/content'
import { Reveal } from './ui/Reveal'
import { SmartImage } from './ui/SmartImage'
import { getUTM, submitLead, type LeadPayload } from '../lib/leads'
import { track } from '../lib/analytics'
import { Honeypot, isBotSubmit } from './ui/Honeypot'
import { SendFailure } from './ui/SendFailure'
import { FieldError, FixFieldsNote, SlowSendNote } from './ui/FormHints'
import { checkPhone, normalizePhone } from '../lib/phone'
import { isEmail, useFormErrors, type FieldErrors } from '../lib/useFormErrors'
import type { KnownContact } from '../lib/klient'
import cover600 from '../assets/grafiki/checklista-tablet-600.webp'

// Pierwsza odpowiedź zgodna z obietnicą „oddzwonię w ciągu godziny". Wcześniej domyślnie było „Rano (8:00–12:00)",
// więc kto nie ruszył tego pola po południu, wysyłał błędną informację. Krótko: dłuższy tekst był ucinany w polu.
const times = ['W ciągu godziny', 'Rano (8:00–12:00)', 'Popołudnie (12:00–16:00)', 'Po 16:00']

type FormState = {
  name: string
  phone: string
  email: string
  timeframe: string
  time: string
  consent: boolean
}

const initial: FormState = {
  name: '',
  phone: '',
  email: '',
  timeframe: '',
  time: times[0],
  consent: false,
}

/** Zapowiedź checklisty dołączanej do formularza (dawniej osobna sekcja „Bezpłatny poradnik"). */
function ChecklistTeaser({ className = '' }: { className?: string }) {
  return (
    <div className={`items-center gap-3.5 rounded-2xl border border-gold-400/25 bg-gold-400/[0.07] p-3 sm:gap-5 sm:p-4 ${className}`}>
      <img
        loading="lazy"
        decoding="async"
        src={cover600}
        width={600}
        height={600}
        alt={leadMagnet.coverAlt}
        className="h-20 w-20 shrink-0 rounded-xl border border-white/10 object-cover lg:h-36 lg:w-36"
      />
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-gold-300">{leadMagnet.eyebrow}</p>
        <p className="mt-1 font-display text-sm font-bold leading-snug text-white lg:text-lg">{leadMagnet.title}</p>
        <p className="mt-1 text-sm leading-relaxed text-white/70 lg:mt-2">{leadMagnet.lead}</p>
      </div>
    </div>
  )
}

function Checklist() {
  return (
    <div className="text-left">
      <h4 className="font-display text-lg font-bold text-white">{leadMagnet.listTitle}</h4>
      <ol className="mt-3 space-y-2">
        {leadMagnet.checklist.map((c, i) => (
          <li
            key={c}
            className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm leading-relaxed text-white/80"
          >
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gold-400/15 font-display text-xs font-bold text-gold-300">
              {i + 1}
            </span>
            {c}
          </li>
        ))}
      </ol>
    </div>
  )
}

type ContactProps = {
  /** Dane podane wcześniej w kalkulatorze — formularz jest już nimi wypełniony. */
  known?: KnownContact | null
  onSent?: (contact: KnownContact) => void
}

export function Contact({ known = null, onSent }: ContactProps = {}) {
  const [form, setForm] = useState<FormState>(initial)
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  // Zgłoszenie nie dotarło. Dane zostają w polach, a „Spróbuj ponownie" wysyła to, co klient ma w nich teraz.
  const [failed, setFailed] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const switched = useRef(false)

  // Podziękowanie i formularz mają różną długość. Po każdej zamianie pokazujemy górę panelu i przenosimy
  // fokus na jego nagłówek — inaczej klient lądował w połowie checklisty albo pod pustym formularzem.
  useEffect(() => {
    if (!switched.current) return
    headingRef.current?.focus({ preventScroll: true })
    const pokaz = () => panelRef.current?.scrollIntoView({ block: 'start' })
    pokaz()
    // Ten numer odblokowuje też wyniki w kalkulatorze wyżej na stronie. Są dłuższe niż formularz, który zastępują,
    // i spychały podziękowanie poza ekran — pokazujemy je jeszcze raz, gdy już się pojawią.
    const t = window.setTimeout(pokaz, 100)
    return () => window.clearTimeout(t)
  }, [sent])
  // Na telefonie komunikat o błędzie wypadał pod dolnym paskiem — przesuwamy go na środek ekranu.
  const failureRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (failed) failureRef.current?.scrollIntoView({ block: 'center' })
  }, [failed])
  // Klient zostawił już dane w kalkulatorze: wpisujemy je w puste pola (i poprawiamy, gdy poprawił tam numer),
  // ale nie ruszamy tego, co sam wpisał tutaj.
  const previousKnown = useRef<KnownContact | null>(null)
  useEffect(() => {
    if (!known) return
    const before = previousKnown.current
    previousKnown.current = known
    const pick = (key: 'name' | 'phone' | 'email' | 'timeframe', now: string) =>
      !now || now === before?.[key] ? (known[key] ?? '') : now
    setForm((f) => ({
      ...f,
      name: pick('name', f.name),
      phone: pick('phone', f.phone),
      email: pick('email', f.email),
      timeframe: pick('timeframe', f.timeframe),
    }))
  }, [known])
  const showSent = (v: boolean) => {
    switched.current = true
    setSent(v)
  }

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  // Kolejność jak na ekranie — pierwszy błąd to pierwsze złe pole od góry.
  const errors: FieldErrors<'phone' | 'name' | 'timeframe' | 'email' | 'consent'> = {}
  const phoneCheck = checkPhone(form.phone)
  if (!phoneCheck.ok) errors.phone = phoneCheck.error
  if (!form.name.trim()) errors.name = 'Podaj imię.'
  if (!form.timeframe) errors.timeframe = 'Zaznacz, kiedy planujesz inwestycję.'
  if (form.email.trim() && !isEmail(form.email)) errors.email = 'Popraw adres e-mail albo zostaw to pole puste.'
  if (!form.consent) errors.consent = 'Zaznacz zgodę, żebym mógł oddzwonić.'
  const { field, error, errorId, validate, hasErrors } = useFormErrors('c', errors)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    // Bot wypełnił pole-pułapkę: udajemy sukces, nic nie wysyłamy.
    if (isBotSubmit(e.target)) return showSent(true)
    void send()
  }

  // „Dziękuję" tylko wtedy, gdy zgłoszenie naprawdę dotarło. Przy błędzie dane zostają w polach,
  // a klient dostaje telefon, WhatsApp i ponowienie.
  const send = async () => {
    if (sending || !validate()) return
    setSending(true)

    // Temperatura leada na podstawie gotowości zakupowej (kiedy planuje).
    const temperature: LeadPayload['leadTemperature'] =
      form.timeframe === 'asap' ? 'goracy' : form.timeframe === '1-3m' ? 'cieply' : 'zimny'

    const contact = {
      name: form.name.trim(),
      phone: normalizePhone(form.phone),
      email: form.email.trim(),
      timeframe: form.timeframe,
    }
    // Minimalny payload zgodny ze strukturą leada (bez danych z kalkulatora)
    const payload: Partial<LeadPayload> & Record<string, unknown> = {
      ...contact,
      consent: form.consent,
      preferredTime: form.time,
      leadTemperature: temperature,
      source: 'formularz-kontakt',
      submittedAt: new Date().toISOString(),
      pageUrl: window.location.href,
      // Z której reklamy/linku przyszedł klient (utm_*) — jak w kalkulatorze i checkliście
      referrer: document.referrer,
      ...getUTM(),
    }

    const res = await submitLead(payload as LeadPayload)
    setSending(false)
    if (res.ok) {
      track.leadSubmit({ source: 'formularz-kontakt', leadTemperature: temperature })
      setFailed(false)
      showSent(true)
      setForm(initial)
      onSent?.({ ...contact, phone: form.phone.trim() })
    } else {
      track.leadError('formularz-kontakt')
      setFailed(true)
    }
  }

  return (
    <section id="kontakt" className="section relative overflow-hidden bg-ink-950 text-white">
      <div className="pointer-events-none absolute inset-0 bg-mesh opacity-60" />
      <div className="pointer-events-none absolute -left-20 bottom-0 h-80 w-80 rounded-full bg-gold-400/15 blur-3xl" />

      <div className="container-px relative">
        <Reveal className="max-w-2xl sm:mx-auto sm:text-center">
          <span className="eyebrow">Kontakt • bezpłatnie</span>
          <h2 className="mt-5 h-section text-white">Umów bezpłatną analizę energetyczną</h2>
          <p className="lead mt-4 sm:mt-5">
            Zostaw numer — oddzwonię w ciągu godziny, sprawdzę Twoje możliwości i powiem, ile możesz zaoszczędzić oraz
            czy łapiesz się na dotację. Bez zobowiązań i bez nachalnej sprzedaży.
          </p>
        </Reveal>

        {/* grid-cols-1 (minmax(0,1fr)): bez tego długi adres e-mail rozpychał karty do krawędzi telefonu */}
        {/* Kotwica dla starych linków do poradnika. Osobny element, a nie id na siatce: trackClicks.ts bierze
            najbliższe id jako źródło kliknięcia, więc telefon i WhatsApp liczyłyby się jako „poradnik". */}
        <span id="poradnik" className="block" />
        {/* Cel przycisków „Zostaw numer": na telefonie sama karta formularza (pole „Telefon" od razu na ekranie),
            od sm góra sekcji razem z nagłówkiem. */}
        <span id="zostaw-numer" className="absolute sm:-top-20" />
        <div className="mt-8 grid grid-cols-1 gap-8 sm:mt-14 lg:grid-cols-[1fr_1.1fr]">
          {/* Profil + kontakt — na mobile POD formularzem (order), na desktopie po lewej */}
          <Reveal direction="right" className="order-2 space-y-4 lg:order-1">
            {/* Od sm: na telefonie ta sama wizytówka jest chwilę wcześniej, w „O mnie" */}
            <div className="hidden items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:flex">
              {/* object-top: w kwadracie widać całą głowę (środek kadru ucinał czubek głowy) */}
              <SmartImage
                src={about.photoSmall}
                alt={`${site.name} — ${site.role}`}
                className="h-14 w-14 shrink-0 rounded-2xl object-cover object-top ring-1 ring-gold-400/30"
              />
              <div>
                <p className="font-display text-lg font-bold">{site.name}</p>
                <p className="text-sm text-gold-300">{site.role}</p>
              </div>
            </div>

            <a
              href={site.phoneHref}
              onClick={() => track.ctaClick('contact_phone')}
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:gap-4 sm:p-5 transition-colors hover:bg-white/[0.08]"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gold-400/20 text-gold-300">
                <Phone className="h-6 w-6" />
              </span>
              <span>
                <span className="block text-sm text-white/65">Zadzwoń bezpośrednio</span>
                <span className="font-display text-lg font-bold">{site.phone}</span>
              </span>
            </a>

            <a
              href={site.emailHref}
              onClick={() => track.ctaClick('contact_email')}
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:gap-4 sm:p-5 transition-colors hover:bg-white/[0.08]"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-500/20 text-brand-300">
                <Mail className="h-6 w-6" />
              </span>
              <span>
                <span className="block text-sm text-white/65">Napisz e-mail</span>
                <span className="text-sm font-medium max-[340px]:text-xs sm:text-base">{site.email}</span>
              </span>
            </a>

            <a
              href={site.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track.ctaClick('contact_whatsapp')}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3.5 text-sm font-semibold text-ink-950 transition-transform hover:-translate-y-0.5"
            >
              <MessageCircle className="h-5 w-5" />
              {/* telefon: krótszy napis, pełny łamał się na dwie linie */}
              <span>
                Napisz na WhatsApp<span className="hidden sm:inline"> — odpowiem w godzinę</span>
              </span>
            </a>

            <p className="flex items-center gap-2 px-1 text-sm text-white/65">
              <CheckCircle2 className="h-4 w-4 text-gold-300" />
              {site.area}
            </p>

            {!sent && !failed && <ChecklistTeaser className="hidden lg:flex" />}
            {/* Po wysłaniu prawa kolumna rośnie o checklistę — okładka wypełnia puste miejsce po lewej */}
            {sent && (
              <img
                src={cover600}
                width={600}
                height={600}
                alt=""
                className="hidden h-[400px] w-full rounded-3xl border border-white/10 object-cover lg:block"
              />
            )}
          </Reveal>

          {/* Formularz — na mobile NAD profilem */}
          <Reveal direction="left" className="order-1 lg:order-2">
            <div
              ref={panelRef}
              className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl backdrop-blur-sm sm:p-8"
            >
              {sent ? (
                <div className="flex flex-col items-center text-center">
                  <span className="grid h-16 w-16 place-items-center rounded-full bg-gold-400/20 text-gold-300">
                    <CheckCircle2 className="h-9 w-9" />
                  </span>
                  <h3 ref={headingRef} tabIndex={-1} className="mt-5 font-display text-2xl font-bold text-white outline-none">
                    Dziękuję!
                  </h3>
                  <p className="mt-2 max-w-sm text-white/60">
                    Twoje zgłoszenie zostało zapisane. Odezwę się najszybciej, jak to możliwe — zwykle w ciągu 1
                    godziny. W pilnej sprawie zadzwoń pod{' '}
                    <a href={site.phoneHref} className="whitespace-nowrap font-semibold text-gold-300">
                      {site.phone}
                    </a>
                    .
                  </p>
                  <div className="mt-6 w-full">
                    <Checklist />
                  </div>
                  <button
                    type="button"
                    onClick={() => showSent(false)}
                    className="btn-outline mt-6"
                  >
                    Wyślij kolejne zgłoszenie
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <Honeypot />
                  <h3 ref={headingRef} tabIndex={-1} className="font-display text-xl font-bold text-white outline-none">
                    Zostaw numer — oddzwonię w ciągu godziny
                  </h3>
                  {known && form.phone === known.phone && (
                    <p className="flex items-start gap-2 text-sm leading-relaxed text-white/75">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                      Dane z kalkulatora są już wpisane. Wybierz porę rozmowy i zaznacz zgodę.
                    </p>
                  )}

                  {/* Telefon i imię na początku: po „Zostaw numer" klient od razu widzi, gdzie go wpisać */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="c-phone" className="field-label">
                        Telefon*
                      </label>
                      <input
                        {...field('phone')}
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        className="field"
                        placeholder="600 100 200"
                        value={form.phone}
                        onChange={(e) => set('phone', e.target.value)}
                      />
                      <FieldError id={errorId('phone')}>{error('phone')}</FieldError>
                    </div>
                    <div>
                      <label htmlFor="c-name" className="field-label">
                        Imię*
                      </label>
                      <input
                        {...field('name')}
                        type="text"
                        autoComplete="given-name"
                        className="field"
                        placeholder="Jan"
                        value={form.name}
                        onChange={(e) => set('name', e.target.value)}
                      />
                      <FieldError id={errorId('name')}>{error('name')}</FieldError>
                    </div>
                  </div>

                  {!failed && <ChecklistTeaser className="flex lg:hidden" />}

                  <div>
                    <p id="c-timeframe-label" className="field-label">
                      {leadTimeframe.label}*
                    </p>
                    <div
                      id="c-timeframe"
                      role="group"
                      aria-labelledby="c-timeframe-label"
                      aria-describedby={error('timeframe') ? errorId('timeframe') : undefined}
                      className="grid gap-2 sm:grid-cols-2"
                    >
                      {leadTimeframe.options.map((o) => {
                        const active = form.timeframe === o.value
                        return (
                          <button
                            key={o.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => set('timeframe', o.value)}
                            className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all ${
                              active
                                ? 'border-gold-400 bg-gold-400/15 text-white'
                                : `${error('timeframe') ? 'border-red-400' : 'border-white/15'} bg-white/[0.03] text-white/85 hover:border-gold-400/50 hover:bg-gold-400/10`
                            }`}
                          >
                            {o.label}
                          </button>
                        )
                      })}
                    </div>
                    <FieldError id={errorId('timeframe')}>{error('timeframe')}</FieldError>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="c-time" className="field-label">
                        Kiedy mam oddzwonić?
                      </label>
                      <select
                        id="c-time"
                        className="field"
                        value={form.time}
                        onChange={(e) => set('time', e.target.value)}
                      >
                        {times.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="c-email" className="field-label">
                        E-mail (opcjonalnie)
                      </label>
                      <input
                        {...field('email', false)}
                        type="email"
                        autoComplete="email"
                        className="field"
                        placeholder="jan@example.com"
                        value={form.email}
                        onChange={(e) => set('email', e.target.value)}
                      />
                      <FieldError id={errorId('email')}>{error('email')}</FieldError>
                    </div>
                  </div>

                  <div>
                    <label className="flex items-start gap-3 text-sm leading-relaxed text-white/70">
                      <input
                        {...field('consent')}
                        type="checkbox"
                        className="zgoda"
                        checked={form.consent}
                        onChange={(e) => set('consent', e.target.checked)}
                      />
                      <span>
                        Wyrażam zgodę na kontakt w celu przedstawienia oferty oraz przetwarzanie moich danych zgodnie z{' '}
                        <a
                          href="polityka-prywatnosci.html"
                          target="_blank"
                          rel="noopener"
                          className="underline decoration-white/30 underline-offset-2 hover:text-gold-300"
                        >
                          polityką prywatności
                        </a>
                        .*
                      </span>
                    </label>
                    <FieldError id={errorId('consent')}>{error('consent')}</FieldError>
                  </div>

                  <FixFieldsNote show={hasErrors} />

                  {failed && !hasErrors && (
                    <div ref={failureRef}>
                      <SendFailure source="kontakt" onRetry={send} retrying={sending} />
                    </div>
                  )}

                  <SlowSendNote sending={sending} />
                  <button type="submit" disabled={sending} className="btn-primary w-full disabled:opacity-60">
                    {sending ? 'Wysyłam…' : 'Zostaw numer — oddzwonię'}
                    {!sending && <Phone className="h-4 w-4" />}
                  </button>

                  <p className="text-center text-sm text-white/60">{leadMicrocopy}</p>
                  <div className="flex items-center justify-center gap-1.5 text-sm text-gold-300/90">
                    <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
                    <span>
                      <span className="font-semibold">{googleReviews.rating}</span> · {googleReviews.count}{' '}
                      {googleReviews.note} — firmy Begolden
                    </span>
                  </div>

                  {/* Checklistę dajemy także przy błędzie wysyłki — klient podał dane i nie może na tym stracić.
                      Na końcu, żeby komunikat o błędzie został tuż nad przyciskiem. */}
                  {failed && (
                    <div className="border-t border-white/10 pt-5">
                      <Checklist />
                    </div>
                  )}
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
