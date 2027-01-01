import { useState } from 'react'
import { ArrowRight, Building2, Car, Gauge, Home, Minus, Plus, Snowflake, ThermometerSun, Tractor } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { CalcInput, ObjectType } from '../../lib/calc'
import { VOIVODESHIPS, calculate } from '../../lib/calc'
import { formatNumber, formatZl } from '../../lib/format'
import { parseKwh } from '../../lib/kwh'
import { useFormErrors } from '../../lib/useFormErrors'
import { FieldError } from '../ui/FormHints'
import { site } from '../../data/content'
import { track } from '../../lib/analytics'

type Props = {
  value: CalcInput
  /** Zawsze funkcją od poprzednich danych: kilka zmian naraz (src/lib/start.tsx) nie może się nawzajem kasować. */
  onChange: (next: (prev: CalcInput) => CalcInput) => void
  onSubmit: () => void
}

const objectTypes: { value: ObjectType; label: string; icon: LucideIcon }[] = [
  { value: 'dom', label: 'Dom', icon: Home },
  { value: 'firma', label: 'Firma', icon: Building2 },
  { value: 'rolne', label: 'Gospodarstwo', icon: Tractor },
]

const toggles: { key: keyof Pick<CalcInput, 'heatPump' | 'ev' | 'ac' | 'dynamicTariff'>; label: string; icon: LucideIcon }[] = [
  { key: 'heatPump', label: 'Pompa ciepła', icon: ThermometerSun },
  { key: 'ev', label: 'Samochód elektryczny / hybryda plug-in', icon: Car },
  { key: 'ac', label: 'Klimatyzacja', icon: Snowflake },
  { key: 'dynamicTariff', label: 'Taryfa dynamiczna', icon: Gauge },
]

/**
 * Zakres suwaka z rachunkiem. Firmom i gospodarstwom 3000 zł nie wystarczało i wynik wychodził za niski.
 * Wyżej nie idziemy: przy większych rachunkach wyliczenie dochodzi do limitu mocy paneli (calc.ts → PV_RANGE)
 * i pokazuje zaniżoną obniżkę. Dla nich jest telefon pod suwakiem.
 */
const BILL: Record<ObjectType, { min: number; max: number; step: number }> = {
  dom: { min: 50, max: 3000, step: 10 },
  firma: { min: 50, max: 8000, step: 50 },
  rolne: { min: 50, max: 4500, step: 50 },
}

export function CalculatorForm({ value, onChange, onSubmit }: Props) {
  const set = <K extends keyof CalcInput>(key: K, v: CalcInput[K]) => onChange((p) => ({ ...p, [key]: v }))

  const bill = BILL[value.objectType]
  /** Kwota dopasowana do zakresu i kroku suwaka dla danego rodzaju obiektu. */
  const fitBill = (amount: number, r = bill) => Math.min(r.max, Math.max(r.min, Math.round(amount / r.step) * r.step))
  const stepBill = (d: number) => onChange((p) => ({ ...p, monthlyBill: fitBill(p.monthlyBill + d) }))
  const setObjectType = (objectType: ObjectType) =>
    onChange((p) => ({ ...p, objectType, monthlyBill: fitBill(p.monthlyBill, BILL[objectType]) }))

  // Zużycie trzymamy jako tekst klienta („5.000", „5 000 kWh"), a do wyliczenia idzie odczytana z niego liczba.
  const [kwhText, setKwhText] = useState(value.annualConsumption ? String(value.annualConsumption) : '')
  const kwh = parseKwh(kwhText)
  const { field, error, errorId, validate } = useFormErrors('calc', kwh.ok ? {} : { consumption: kwh.error })
  const setConsumption = (text: string) => {
    setKwhText(text)
    const parsed = parseKwh(text)
    set('annualConsumption', parsed.ok ? parsed.value : 0)
  }
  const fromKwh = kwh.ok && kwh.value > 0
  // Zużycie większe, niż odpowiada końcowi suwaka: wyliczenie tak samo byłoby zaniżone (patrz BILL wyżej).
  const overLimit = fromKwh && calculate(value).annualBill > bill.max * 12
  const callMe = (
    <>
      Zadzwoń, policzę indywidualnie:{' '}
      <a
        href={site.phoneHref}
        onClick={() => track.ctaClick('calculator_bill_max')}
        className="whitespace-nowrap font-semibold underline decoration-gold-300/40 underline-offset-4"
      >
        {site.phone}
      </a>
    </>
  )
  const stepButton =
    'grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/[0.03] text-white/80 transition-colors hover:border-gold-400/50 hover:text-gold-300 disabled:opacity-30'

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (validate()) onSubmit()
      }}
      className="space-y-7"
      noValidate
    >
      {/* Typ obiektu */}
      <div>
        <p id="calc-obiekt" data-krok tabIndex={-1} className="field-label outline-none">
          Rodzaj obiektu
        </p>
        {/* Telefon: trzecia kolumna na szerokość napisu — „Gospodarstwo" wychodziło poza kafelek */}
        <div role="group" aria-labelledby="calc-obiekt" className="grid grid-cols-[1fr_1fr_auto] gap-2 sm:grid-cols-3 sm:gap-2.5">
          {objectTypes.map((o) => {
            const active = value.objectType === o.value
            return (
              <button
                key={o.value}
                type="button"
                aria-pressed={active}
                onClick={() => setObjectType(o.value)}
                className={`flex flex-col items-center gap-2 rounded-2xl border px-3 py-4 text-sm font-medium transition-all max-[359px]:px-2 ${
                  active
                    ? 'border-gold-400 bg-gold-400/10 text-gold-200 shadow-glow-gold'
                    : 'border-white/15 bg-white/[0.03] text-white/70 hover:border-white/30'
                }`}
              >
                <o.icon className="h-6 w-6" strokeWidth={1.75} />
                {o.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Rachunek miesięczny — suwak. Przygaszony, gdy liczymy z podanego zużycia */}
      <div className={`transition-opacity ${fromKwh ? 'opacity-45' : ''}`}>
        <div className="flex items-baseline justify-between">
          <label htmlFor="bill" className="field-label mb-0">
            Miesięczny rachunek za prąd
          </label>
          <span className="font-display text-lg font-bold text-gold-300">
            {formatZl(value.monthlyBill)}
          </span>
        </div>
        {/* Przyciski ± przy suwaku: palcem trudno trafić suwakiem w dokładną kwotę */}
        <div className="mt-1 flex items-center gap-2">
          <button
            type="button"
            onClick={() => stepBill(-bill.step)}
            disabled={value.monthlyBill <= bill.min}
            aria-label={`Zmniejsz rachunek o ${bill.step} zł`}
            className={stepButton}
          >
            <Minus className="h-4 w-4" />
          </button>
          <input
            id="bill"
            type="range"
            min={bill.min}
            max={bill.max}
            step={bill.step}
            value={value.monthlyBill}
            aria-valuetext={`${formatZl(value.monthlyBill)}`}
            onChange={(e) => set('monthlyBill', Number(e.target.value))}
            className="range min-w-0 flex-1"
          />
          <button
            type="button"
            onClick={() => stepBill(bill.step)}
            disabled={value.monthlyBill >= bill.max}
            aria-label={`Zwiększ rachunek o ${bill.step} zł`}
            className={stepButton}
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <div className="flex justify-between px-[3.25rem] text-sm text-white/65">
          <span>{formatZl(bill.min)}</span>
          <span>{formatZl(bill.max)}</span>
        </div>
        {value.monthlyBill >= bill.max && !fromKwh && (
          <p className="mt-2 text-sm leading-relaxed text-gold-300">
            Masz wyższy rachunek? {callMe}
          </p>
        )}
      </div>

      {/* Roczne zużycie (opcjonalnie) + województwo */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="calc-consumption" className="field-label">
            Roczne zużycie energii
            <span className="ml-1 font-normal text-white/60">(jeśli znasz)</span>
          </label>
          <div className="relative">
            <input
              {...field('consumption', false)}
              // text zamiast number: „5.000" było czytane jako 5 kWh i wychodziło 10 zł oszczędności rocznie
              type="text"
              inputMode="numeric"
              autoComplete="off"
              className="field pr-14"
              placeholder="np. 5000"
              value={kwhText}
              onChange={(e) => setConsumption(e.target.value)}
            />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-white/60">
              kWh
            </span>
          </div>
          <FieldError id={errorId('consumption')}>{error('consumption')}</FieldError>
          {fromKwh && (
            <p role="status" className="mt-1.5 text-sm leading-snug text-gold-300">
              Liczę z podanego zużycia ({formatNumber(kwh.ok ? kwh.value : 0)} kWh), kwotę rachunku pomijam.{' '}
              {overLimit && <>To duże zużycie, więc wynik będzie zaniżony. {callMe}</>}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="voivodeship" className="field-label">
            Województwo
          </label>
          <select
            id="voivodeship"
            className="field"
            value={value.voivodeship}
            onChange={(e) => set('voivodeship', e.target.value)}
          >
            {VOIVODESHIPS.map((v) => (
              <option key={v.value} value={v.value}>
                {v.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Dodatkowe odbiory */}
      <div>
        <p id="calc-odbiory" className="field-label">
          Co posiadasz lub planujesz? (opcjonalnie)
        </p>
        <div role="group" aria-labelledby="calc-odbiory" className="grid grid-cols-2 gap-2.5 max-[340px]:grid-cols-1">
          {toggles.map((t) => {
            const active = value[t.key]
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => set(t.key, !active)}
                aria-pressed={active}
                className={`flex min-h-12 items-center gap-2 rounded-xl border px-3 py-2.5 text-sm sm:gap-3 sm:px-4 sm:py-3 font-medium transition-all ${
                  active
                    ? 'border-gold-400 bg-gold-400/10 text-gold-200'
                    : 'border-white/15 bg-white/[0.03] text-white/70 hover:border-white/30'
                }`}
              >
                <span
                  // telefon: sama ikona bez kafelka — inaczej „Klimatyzacja" i „dynamiczna" nie mieściły się w ramce
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-lg sm:h-8 sm:w-8 ${
                    active ? 'text-gold-300 sm:bg-gold-400 sm:text-ink-950' : 'text-white/60 sm:bg-white/5'
                  }`}
                >
                  <t.icon className="h-4 w-4" />
                </span>
                <span className="text-left leading-tight">{t.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      <button type="submit" className="btn-primary group w-full">
        Oblicz oszczędności
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </button>
      <p className="text-center text-sm text-white/60">
        Wyniki są orientacyjne. Dokładne wyliczenie przygotuję podczas bezpłatnej analizy.
      </p>
    </form>
  )
}
