import type { FormEvent } from 'react'
import { ArrowLeft, BatteryCharging, Lock, ShieldCheck, Sparkles, Star, Sun } from 'lucide-react'
import type { CalcResult } from '../../lib/calc'
import type { LeadContact } from '../../lib/leads'
import { CountUp } from '../ui/CountUp'
import { googleReviews, leadMicrocopy, leadTimeframe } from '../../data/content'
import { Honeypot, isBotSubmit } from '../ui/Honeypot'
import { FieldError, FixFieldsNote } from '../ui/FormHints'
import { checkPhone } from '../../lib/phone'
import { isEmail, useFormErrors, type FieldErrors } from '../../lib/useFormErrors'
import { formatZl } from '../../lib/format'

type Props = {
  result: CalcResult
  /** Dane klienta trzyma Calculator — dzięki temu „Zmień dane" ich nie kasuje. */
  contact: LeadContact
  onContactChange: (next: LeadContact) => void
  onUnlock: () => void
  onBack: () => void
}

/** Błędy w danych klienta. Kolejność jak na ekranie — pierwszy błąd to pierwsze złe pole od góry. */
export function bledyKontaktu(form: LeadContact) {
  const errors: FieldErrors<'name' | 'phone' | 'email' | 'timeframe' | 'consent'> = {}
  const phoneCheck = checkPhone(form.phone)
  if (!form.name.trim()) errors.name = 'Podaj imię.'
  if (!phoneCheck.ok) errors.phone = phoneCheck.error
  if (form.email.trim() && !isEmail(form.email)) errors.email = 'Popraw adres e-mail albo zostaw to pole puste.'
  if (!form.timeframe) errors.timeframe = 'Wybierz, kiedy planujesz inwestycję.'
  if (!form.consent) errors.consent = 'Zaznacz zgodę, żeby zobaczyć pełne wyniki.'
  return errors
}

export function LeadGate({ result, contact: form, onContactChange, onUnlock, onBack }: Props) {
  const set = <K extends keyof LeadContact>(key: K, v: LeadContact[K]) => onContactChange({ ...form, [key]: v })

  const { field, error, errorId, validate, hasErrors } = useFormErrors('l', bledyKontaktu(form))

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    // Bot wypełnił pole-pułapkę: przerywamy bez wysyłki.
    if (isBotSubmit(e.target)) return
    if (validate()) onUnlock()
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.05fr]">
      {/* Teaser — haczyk */}
      <div className="relative flex flex-col justify-center">
        <span className="eyebrow w-fit max-sm:tracking-[0.06em]">
          <Sparkles className="h-3.5 w-3.5" /> Twoja wstępna analiza jest gotowa
        </span>
        {/* Nagłówkiem jest sam niższy rachunek — nigdy większy niż rachunek. Zarobek na taryfie
            dynamicznej osobno, żeby klient nie widział „oszczędzisz więcej, niż płacisz". */}
        <h3 data-krok tabIndex={-1} className="mt-5 outline-none">
          <span className="block text-sm uppercase tracking-wider text-white/65">Twój rachunek za prąd niższy o</span>{' '}
          <span className="mt-1 block font-display text-5xl font-extrabold text-gradient sm:text-6xl">
            <CountUp to={result.billSavings} suffix={' zł'} />{' '}
            <span className="ml-1 font-sans text-lg font-semibold text-white/60 sm:text-xl">rocznie</span>
          </span>
        </h3>
        <p className="mt-2 text-sm text-white/65">
          To ok. <span className="font-semibold text-white">{Math.round(result.billReduction * 100)}%</span> obecnego
          rachunku ({formatZl(result.annualBill)} rocznie).
        </p>
        {result.tariffGain > 0 && (
          <p className="mt-1 text-sm font-medium text-gold-300">
            + ok. {formatZl(result.tariffGain)} rocznie z taryfy dynamicznej
          </p>
        )}

        {/* Dobór pokazujemy od razu, bez numeru — kalkulator go obiecuje, a wcześniej był zablokowany */}
        <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3">
          {[
            {
              icon: Sun,
              label: 'Moc paneli',
              to: result.pvPowerKwp,
              decimals: Number.isInteger(result.pvPowerKwp) ? 0 : 1,
              suffix: '\u00a0kWp',
            },
            { icon: BatteryCharging, label: 'Magazyn', to: result.storageKwh, decimals: 0, suffix: '\u00a0kWh' },
          ].map((d) => (
            <div key={d.label} className="rounded-2xl border border-gold-400/25 bg-gold-400/[0.07] p-3.5 sm:p-4">
              <dt className="flex items-center gap-2 text-sm text-white/70">
                <d.icon className="h-4 w-4 shrink-0 text-gold-300" /> {d.label}
              </dt>
              <dd className="mt-1 whitespace-nowrap font-display text-2xl font-bold text-white max-[350px]:text-lg">
                <CountUp to={d.to} decimals={d.decimals} suffix={d.suffix} />
              </dd>
            </div>
          ))}
        </dl>

        <p className="mt-4 max-w-md leading-relaxed text-white/65">
          Po zostawieniu kontaktu zobaczysz też{' '}
          {/* dotacji nie obiecujemy, gdy ten wariant jej nie ma (np. firma) */}
          <span className="font-semibold text-white">
            {result.subsidy > 0 ? 'czas zwrotu i dofinansowanie' : 'czas zwrotu'}
          </span>
          , autokonsumpcję, prognozę na 10 i 20 lat, redukcję CO₂ oraz pobierzesz analizę w PDF.
        </p>

        {/* Zablokowany podgląd */}
        <div className="relative mt-6 hidden sm:block">
          <div className="grid grid-cols-3 gap-3 blur-[6px]">
            {['Czas zwrotu', result.subsidy > 0 ? 'Dofinansowanie' : 'Obniżka rachunku', 'Autokonsumpcja', 'Oszczędności 10 lat', 'Oszczędności 20 lat', 'CO₂'].map((l) => (
              <div key={l} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-sm text-white/65">{l}</p>
                <p className="mt-2 h-5 w-12 rounded bg-white/15" />
              </div>
            ))}
          </div>
          <div className="absolute inset-0 grid place-items-center">
            <span className="grid h-12 w-12 place-items-center rounded-full border border-gold-400/40 bg-ink-900/80 text-gold-300 backdrop-blur">
              <Lock className="h-5 w-5" />
            </span>
          </div>
        </div>
      </div>

      {/* Formularz lead magnet */}
      <div className="rounded-3xl border border-gold-400/25 bg-white/[0.04] p-4 shadow-glow-gold backdrop-blur-sm sm:p-8">
        <h3 className="font-display text-xl font-bold text-white">Odblokuj pełne wyniki</h3>
        <p className="mt-1.5 text-sm text-white/70">
          Oddzwonię i omówię wyniki. E-mail opcjonalnie — wyślę na niego pełną analizę. Bez spamu.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <Honeypot />
          <div>
            <label htmlFor="l-name" className="field-label">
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="l-phone" className="field-label">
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
              <label htmlFor="l-zip" className="field-label">
                Kod pocztowy
              </label>
              <input
                id="l-zip"
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                className="field"
                placeholder="20-001"
                value={form.postalCode}
                onChange={(e) => set('postalCode', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label htmlFor="l-email" className="field-label">
              Adres e-mail (opcjonalnie)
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

          <div>
            <label htmlFor="l-timeframe" className="field-label">
              {leadTimeframe.label}*
            </label>
            <select
              {...field('timeframe')}
              className="field"
              value={form.timeframe}
              onChange={(e) => set('timeframe', e.target.value)}
            >
              <option value="">{leadTimeframe.placeholder}</option>
              {leadTimeframe.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <FieldError id={errorId('timeframe')}>{error('timeframe')}</FieldError>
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
                Wyrażam zgodę na kontakt w sprawie wyników analizy i przetwarzanie moich danych zgodnie z{' '}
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

          {/* Zgoda marketingowa osobno i dobrowolna — bez niej wyniki też się odblokują. */}
          <label className="flex items-start gap-3 text-sm leading-relaxed text-white/60">
            <input
              type="checkbox"
              className="zgoda"
              checked={form.marketingConsent}
              onChange={(e) => set('marketingConsent', e.target.checked)}
            />
            Chcę też dostawać informacje o dotacjach i nowościach (opcjonalnie). Zgodę mogę wycofać w każdej chwili.
          </label>

          <FixFieldsNote show={hasErrors} />

          <button type="submit" className="btn-primary w-full">
            Pokaż moje pełne wyniki
          </button>

          <p className="text-center text-sm text-white/60">{leadMicrocopy}</p>
          <div className="flex items-center justify-center gap-1.5 text-sm text-gold-300/90">
            <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
            <span>
              <span className="font-semibold">{googleReviews.rating}</span> · {googleReviews.count}{' '}
              {googleReviews.note} — firmy Begolden
            </span>
          </div>

          <div className="flex items-center justify-center gap-4 text-sm max-[359px]:flex-wrap max-[359px]:gap-y-0 text-white/60">
            <button type="button" onClick={onBack} className="flex min-h-11 items-center gap-1 whitespace-nowrap hover:text-white/70">
              <ArrowLeft className="h-3.5 w-3.5" /> Zmień dane
            </button>
            <span className="flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-gold-300" /> Dane bezpieczne, zgodnie z RODO
            </span>
          </div>
        </form>
      </div>
    </div>
  )
}
