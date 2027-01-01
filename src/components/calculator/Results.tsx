import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  BadgePercent,
  BatteryCharging,
  Car,
  Clock,
  Download,
  Leaf,
  MessageCircle,
  PiggyBank,
  RefreshCw,
  Sun,
} from 'lucide-react'
import { SUBSIDY_PROGRAM, type CalcInput, type CalcResult } from '../../lib/calc'
import { site } from '../../data/content'
import { CountUp } from '../ui/CountUp'
import { formatNumber, formatZl } from '../../lib/format'
import { generateWycenaPdf } from '../../lib/pdf'
import { SavingsChart } from './SavingsChart'
import { track } from '../../lib/analytics'
import { bezAnimacji, gdyWidac, KRZYWA } from '../../lib/ruch'

type Props = {
  result: CalcResult
  input: CalcInput
  name: string
  onRecalculate: () => void
}

const ENERGY_INFLATION = 0.05

/** Pierścień postępu (gauge) dla autokonsumpcji. */
function Ring({ value }: { value: number }) {
  const pct = Math.round(value * 100)
  const r = 52
  const c = 2 * Math.PI * r
  const offset = c * (1 - value)
  const luk = useRef<SVGCircleElement>(null)
  useEffect(() => {
    const el = luk.current
    if (!el || bezAnimacji()) return
    return gdyWidac(el, () =>
      el.animate([{ strokeDashoffset: c }, { strokeDashoffset: offset }], { duration: 1400, easing: KRZYWA }),
    )
  }, [c, offset])
  return (
    <div className="relative grid h-32 w-32 shrink-0 place-items-center max-[359px]:h-20 max-[359px]:w-20">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="10" />
        <circle
          ref={luk}
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="url(#ringGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="120" y2="120">
            <stop stopColor="#e1bd5b" />
            <stop offset="1" stopColor="#bb8718" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute text-center">
        <p className="font-display text-3xl font-extrabold text-white max-[359px]:text-xl">
          <CountUp to={pct} suffix="%" />
        </p>
      </div>
    </div>
  )
}

export function Results({ result, input, name, onRecalculate }: Props) {
  const [pdfLoading, setPdfLoading] = useState(false)
  const [pdfError, setPdfError] = useState(false)
  // Na telefonie komunikat wypadał pod dolnym paskiem — przesuwamy go na środek ekranu.
  const pdfErrorRef = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (pdfError) pdfErrorRef.current?.scrollIntoView({ block: 'center' })
  }, [pdfError])

  const handlePdf = async () => {
    setPdfLoading(true)
    setPdfError(false)
    try {
      await generateWycenaPdf(input, result, name)
      track.ctaClick('pdf_download')
    } catch (err) {
      console.error('[pdf] Nie udało się wygenerować PDF:', err)
      setPdfError(true)
    } finally {
      setPdfLoading(false)
    }
  }

  const series = Array.from({ length: 20 }, (_, i) => {
    const year = i + 1
    const value =
      result.annualSavings * ((Math.pow(1 + ENERGY_INFLATION, year) - 1) / ENERGY_INFLATION)
    return { year, value: Math.round(value) }
  })
  const paybackYear = Math.max(1, Math.round(result.paybackYears))

  return (
    <div className="space-y-6">
      {/* Nagłówek */}
      <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <span className="eyebrow">Twoja spersonalizowana analiza</span>
          <h3 data-krok tabIndex={-1} className="mt-3 text-white/60 outline-none">
            System obniży Twój rachunek o około{' '}
            <span className="font-bold text-gold-300">{Math.round(result.billReduction * 100)}%</span>.
            <span className="sr-only"> Łączna korzyść rocznie: {formatZl(result.annualSavings)}.</span> Oto szczegóły.
          </h3>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <a
            href="#zostaw-numer"
            onClick={() => track.ctaClick('results_book_top')}
            className="btn-primary group min-h-11 whitespace-nowrap !py-2.5 !text-sm"
          >
            Zarezerwuj 15-min rozmowę
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
          <button
            type="button"
            onClick={onRecalculate}
            className="flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white/70 transition-colors hover:border-white/35 hover:text-white"
          >
            <RefreshCw className="h-4 w-4" /> Przelicz ponownie
          </button>
        </div>
      </div>

      {/* Główne metryki */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="card relative flex items-center gap-4 overflow-hidden p-4 sm:block sm:p-6">
          <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gold-400/10 blur-2xl" />
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold-400/15 text-gold-300">
            <PiggyBank className="h-6 w-6" />
          </span>
          <div>
            <p className="text-sm text-white/70 sm:mt-4">Łączna korzyść rocznie</p>
            <p className="mt-1 font-display text-3xl font-extrabold sm:text-2xl lg:text-3xl text-gradient">
              <CountUp to={result.annualSavings} suffix={' zł'} />
            </p>
            <p className="mt-1 text-sm leading-relaxed text-white/60">
              {formatZl(result.billSavings)} niższy rachunek
              {result.tariffGain > 0 && <> + {formatZl(result.tariffGain)} z taryfy dynamicznej</>}
            </p>
          </div>
        </div>

        <div className="card relative flex items-center gap-4 overflow-hidden p-4 sm:block sm:p-6">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-500/20 text-brand-300">
            <Clock className="h-6 w-6" />
          </span>
          <div>
            <p className="text-sm text-white/70 sm:mt-4">
              {result.subsidy > 0 ? 'Zwrot po dofinansowaniu' : 'Czas zwrotu'}
            </p>
            <p className="mt-1 font-display text-3xl font-extrabold sm:text-2xl lg:text-3xl text-white">
              <CountUp to={result.paybackYears} decimals={1} suffix=" lat" />
            </p>
            <p className="mt-1 text-sm text-emerald-300/80">
              {result.subsidy > 0 ? 'z dotacją na magazyn energii' : 'bez dotacji'}
            </p>
          </div>
        </div>

        <div className="card relative flex items-center gap-4 overflow-hidden p-4 sm:block sm:p-6">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-500/15 text-emerald-300">
            <Leaf className="h-6 w-6" />
          </span>
          <div>
            <p className="text-sm text-white/70 sm:mt-4">Redukcja CO₂ rocznie</p>
            <p className="mt-1 font-display text-3xl font-extrabold sm:text-2xl lg:text-3xl text-white">
              <CountUp to={result.co2PerYear} suffix=" kg" />
            </p>
            <p className="mt-1 text-sm text-white/60">
              ~{formatNumber(Math.round(result.co2Over20y / 1000))} ton w 20 lat
            </p>
          </div>
        </div>
      </div>

      {/* Komunikat dla posiadaczy EV / hybrydy plug-in */}
      {result.ev && (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.06] p-4 sm:p-5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-emerald-400/15 text-emerald-300">
            <Car className="h-5 w-5" />
          </span>
          <p className="text-sm leading-relaxed text-white/75">
            <span className="font-semibold text-emerald-200">Masz samochód elektryczny lub hybrydę plug-in?</span>{' '}
            Ładując auto w najtańszych godzinach taryfy dynamicznej, zwrot z inwestycji jest jeszcze szybszy — „tankujesz"
            energię po najniższych stawkach, a system zarządzania energią (HEMS) robi to za Ciebie automatycznie.
          </p>
        </div>
      )}

      {/* Rekomendacja systemu: trzy kolumny dopiero od lg, na tablecie kółko wychodziło z karty */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        <div className="card flex items-center gap-4 p-4 sm:p-6">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gold-400/15 text-gold-300">
            <Sun className="h-6 w-6" />
          </span>
          <div>
            <p className="text-sm text-white/70">Rekomendowana moc PV</p>
            <p className="font-display text-2xl font-bold text-white">
              <CountUp to={result.pvPowerKwp} decimals={1} suffix=" kWp" />
            </p>
          </div>
        </div>

        <div className="card flex items-center gap-4 p-4 sm:p-6">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gold-400/15 text-gold-300">
            <BatteryCharging className="h-6 w-6" />
          </span>
          <div>
            <p className="text-sm text-white/70">Sugerowany magazyn</p>
            <p className="font-display text-2xl font-bold text-white">
              <CountUp to={result.storageKwh} suffix=" kWh" />
            </p>
          </div>
        </div>

        <div className="card flex items-center justify-between gap-2 p-4 sm:p-6 sm:max-lg:col-span-2">
          <div>
            <p className="text-sm text-white/70">Autokonsumpcja</p>
            <p className="text-sm text-white/60">udział własnej energii</p>
          </div>
          <Ring value={result.selfConsumption} />
        </div>
      </div>

      {/* Projekcja długoterminowa + wykres */}
      <div className="card p-4 sm:p-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:items-center">
          <div>
            <h4 className="font-display text-lg font-bold text-white">Twoja korzyść w czasie</h4>
            <p className="mt-1.5 text-sm text-white/70">
              Niższy rachunek{result.tariffGain > 0 ? ' i zarobek na taryfie dynamicznej' : ''} łącznie, z
              uwzględnieniem wzrostu cen energii (~5%/rok).
            </p>
            {/* Telefon i komputer (obok wykresu): kwoty jedna pod drugą — w dwóch kolumnach duże były ucinane */}
            <div className="mt-5 grid gap-2 sm:grid-cols-2 sm:gap-4 lg:grid-cols-1 lg:gap-2">
              <div className="flex items-baseline justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 sm:block sm:p-4">
                <p className="text-sm text-white/65">W ciągu 10 lat</p>
                <p className="whitespace-nowrap font-display text-2xl font-extrabold text-gradient sm:mt-1">
                  <CountUp to={result.savings10y} suffix={' zł'} />
                </p>
              </div>
              <div className="flex items-baseline justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 sm:block sm:p-4">
                <p className="text-sm text-white/65">W ciągu 20 lat</p>
                <p className="whitespace-nowrap font-display text-2xl font-extrabold text-gradient sm:mt-1">
                  <CountUp to={result.savings20y} suffix={' zł'} />
                </p>
              </div>
            </div>
          </div>
          <SavingsChart data={series} paybackYear={paybackYear} />
        </div>
      </div>

      {/* Podsumowanie inwestycji */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card flex items-center gap-4 p-4 sm:p-6">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-emerald-500/15 text-emerald-300">
            <BadgePercent className="h-6 w-6" />
          </span>
          <div>
            <p className="text-sm text-white/70">Dofinansowanie</p>
            <p className="font-display text-2xl font-bold text-emerald-300">{formatZl(result.subsidy)}</p>
            <p className="mt-0.5 text-sm text-white/60">
              {result.subsidy > 0
                ? `program „${SUBSIDY_PROGRAM}”, 30% kosztów magazynu`
                : `program „${SUBSIDY_PROGRAM}” nie obejmuje tego wariantu`}
            </p>
          </div>
        </div>
        <div className="card flex flex-col justify-center p-4 sm:p-6">
          <p className="text-sm text-white/70">Roczna produkcja energii</p>
          <p className="mt-1 font-display text-2xl font-bold text-white">
            {formatNumber(result.pvProduction)} kWh
          </p>
        </div>
      </div>

      {/* CTA */}
      <div className="relative overflow-hidden rounded-3xl border border-gold-400/25 bg-gradient-to-br from-gold-400/15 via-ink-800 to-ink-900 p-4 py-6 text-center sm:p-8">
        <h4 className="font-display text-xl font-bold text-white sm:text-2xl">
          Następny krok: zarezerwuj bezpłatną 15-min rozmowę
        </h4>
        <p className="mx-auto mt-2 max-w-xl text-sm text-white/65">
          To wynik orientacyjny. Na 15-minutowej rozmowie przejdę z Tobą przez dobór systemu, ofertę i czas zwrotu —
          w dogodnej dla Ciebie porze, bez zobowiązań.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <a href="#zostaw-numer" onClick={() => track.ctaClick('results_book')} className="btn-primary group whitespace-nowrap max-sm:!px-4">
            Zarezerwuj 15-min rozmowę
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
          <button
            type="button"
            onClick={handlePdf}
            disabled={pdfLoading}
            className="btn-ghost disabled:opacity-60"
          >
            <Download className="h-4 w-4" /> {pdfLoading ? 'Generuję PDF…' : 'Pobierz analizę w PDF'}
          </button>
          <a
            href={site.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track.ctaClick('results_whatsapp')}
            className="btn-outline"
          >
            <MessageCircle className="h-4 w-4" /> Zapytaj na WhatsApp
          </a>
        </div>
        {pdfError && (
          <p ref={pdfErrorRef} role="alert" className="mx-auto mt-4 max-w-xl rounded-lg bg-red-500/15 px-3 py-2 text-sm font-medium text-red-300">
            Nie udało się pobrać PDF. Sprawdź internet i spróbuj ponownie albo napisz na WhatsApp, a wyślę Ci analizę.
          </p>
        )}
      </div>
    </div>
  )
}
