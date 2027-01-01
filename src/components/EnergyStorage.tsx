import { useRef } from 'react'
import { ArrowRight, Zap } from 'lucide-react'
import { energyStorage } from '../data/content'
import { Reveal } from './ui/Reveal'
import { track } from '../lib/analytics'
import { useRosnaceSlupki } from '../lib/ruch'
import { EnergySystem } from './EnergySystem'

// Reprezentatywna dobowa krzywa cen energii (zł/kWh) — ilustracja taryfy dynamicznej.
const PRICES = [
  0.45, 0.4, 0.38, 0.37, 0.4, 0.5, 0.7, 0.95, 0.9, 0.75, 0.6, 0.5, 0.42, 0.4, 0.45, 0.55, 0.78, 1.05,
  1.2, 1.1, 0.95, 0.8, 0.65, 0.55,
]
const CHARGE_MAX = 0.45
const DISCHARGE_MIN = 0.95
const MAXP = Math.max(...PRICES)

function TariffChart() {
  // W HTML słupki mają od razu docelową wysokość; rosną dopiero w przeglądarce, gdy wykres wjedzie w ekran.
  const ref = useRef<HTMLDivElement>(null)
  useRosnaceSlupki(ref, 600, 20)
  return (
    <div className="card flex h-full flex-col p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-gold-400/15 text-gold-300">
          <Zap className="h-4 w-4" />
        </span>
        <div>
          <p className="font-display text-sm font-bold text-white">{energyStorage.tariff.title}</p>
        </div>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-white/70">{energyStorage.tariff.lead}</p>

      {/* Od lg wykres wypełnia wysokość karty — obok stoi wyższa karta z przykładem i zostawała pusta dolna część */}
      <div ref={ref} className="mt-5 flex h-[150px] items-stretch gap-[3px] lg:h-auto lg:min-h-[150px] lg:flex-1">
        {PRICES.map((p, h) => {
          const charge = p <= CHARGE_MAX
          const discharge = p >= DISCHARGE_MIN
          const color = charge
            ? 'bg-emerald-400/80'
            : discharge
              ? 'bg-gradient-to-t from-gold-500 to-gold-300'
              : 'bg-white/15'
          return (
            <div key={h} className="flex flex-1 flex-col justify-end">
              <div data-slupek style={{ height: `${(p / MAXP) * 100}%` }} className={`w-full rounded-t-sm ${color}`} />
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex justify-between text-sm text-white/60">
        <span>00:00</span>
        <span>06:00</span>
        <span>12:00</span>
        <span>18:00</span>
        <span>23:00</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-white/65">
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-emerald-400/80" /> {energyStorage.tariff.chargeLabel}
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-gradient-to-t from-gold-500 to-gold-300" />{' '}
          {energyStorage.tariff.dischargeLabel}
        </span>
      </div>
    </div>
  )
}

export function EnergyStorage() {
  return (
    <section id="magazyny-energii" className="section relative overflow-hidden bg-ink-900">
      <div className="pointer-events-none absolute -left-24 top-1/4 h-80 w-80 rounded-full bg-gold-400/10 blur-3xl" />
      <div className="container-px relative">
        <Reveal className="section-head-split mx-auto max-w-5xl">
          <div>
            <span className="eyebrow">{energyStorage.eyebrow}</span>
            <h2 className="mt-5 h-section text-white">{energyStorage.title}</h2>
          </div>
          <p className="lead">{energyStorage.lead}</p>
        </Reveal>

        {/* Interaktywna ilustracja: jak działa dom z magazynem */}
        <Reveal className="mx-auto mt-8 max-w-5xl sm:mt-10">
          <EnergySystem />
        </Reveal>

        {/* Od lg przykład z życia i wykres taryfy obok siebie (wcześniej jeden pod drugim — ok. 400 px więcej) */}
        <div className="mx-auto mt-8 grid max-w-5xl gap-5 lg:grid-cols-2">
        {/* Mini-case: konkretne liczby + awersja do straty */}
        <Reveal className="h-full">
          <div className="h-full rounded-3xl border border-gold-400/20 bg-white/[0.03] p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="eyebrow">{energyStorage.miniCase.badge}</span>
              <p className="font-display text-sm font-semibold text-white/80">{energyStorage.miniCase.title}</p>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-white/75">
              <span className="font-semibold text-gold-200">Co miesiąc tracisz:</span> {energyStorage.miniCase.loss}
            </p>
            <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-stretch gap-2 max-[359px]:gap-1 sm:mt-6 sm:items-center sm:gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] px-2 py-4 text-center max-[359px]:px-1 sm:p-5">
                <p className="grid min-h-8 place-items-center text-sm text-white/70 sm:min-h-0">{energyStorage.miniCase.before.label}</p>
                <p className="mt-3 whitespace-nowrap font-display text-2xl font-bold text-white/80 sm:text-3xl">{energyStorage.miniCase.before.bill}</p>
                <p className="text-sm text-white/65">{energyStorage.miniCase.before.billLabel}</p>
                <p className="mt-3 font-display text-base font-semibold text-white/70">{energyStorage.miniCase.before.self}</p>
                <p className="text-sm max-[374px]:text-xs text-white/65">{energyStorage.miniCase.before.selfLabel}</p>
              </div>
              <div className="grid place-items-center text-gold-300">
                <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="rounded-2xl border border-gold-400/30 bg-gold-400/10 px-2 py-4 text-center max-[359px]:px-1 sm:p-5">
                <p className="grid min-h-8 place-items-center text-sm text-gold-200/90 sm:min-h-0">{energyStorage.miniCase.after.label}</p>
                <p className="mt-3 whitespace-nowrap font-display text-2xl font-extrabold text-gradient sm:text-3xl">{energyStorage.miniCase.after.bill}</p>
                <p className="text-sm text-white/60">{energyStorage.miniCase.after.billLabel}</p>
                <p className="mt-3 font-display text-base font-semibold text-gold-200">{energyStorage.miniCase.after.self}</p>
                <p className="text-sm max-[374px]:text-xs text-white/60">{energyStorage.miniCase.after.selfLabel}</p>
              </div>
            </div>
            <p className="mt-4 text-center text-base text-white/80 sm:mt-5">
              {energyStorage.miniCase.diff.text}{' '}
              <span className="whitespace-nowrap font-display text-lg font-bold text-gold-300">{energyStorage.miniCase.diff.amount}</span>{' '}
              {energyStorage.miniCase.diff.unit}.
            </p>
          </div>
        </Reveal>

        {/* Wykres taryfy dynamicznej */}
        <Reveal className="h-full">
          <TariffChart />
        </Reveal>
        </div>

        {/* CTA tuż pod porównaniem — moment najwyższej motywacji */}
        <Reveal className="mx-auto mt-8 max-w-3xl text-center">
          <a
            href="#kalkulator"
            onClick={() => track.ctaClick('storage_comparison')}
            className="btn-primary group"
          >
            Policz swój wariant z magazynem
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
          <p className="mt-3 text-sm text-white/55">Bezpłatnie, bez zobowiązań — wynik w 60 sekund.</p>
        </Reveal>
      </div>
    </section>
  )
}
