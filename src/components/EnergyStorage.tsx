import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Zap } from 'lucide-react'
import { energyStorage } from '../data/content'
import { Reveal } from './ui/Reveal'
import { track } from '../lib/analytics'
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
  // Reduced-motion (także prerender): słupki od razu w docelowej wysokości — bez tego do
  // statycznego HTML trafiał pusty wykres (wszystkie słupki height: 0px).
  const reduce = useReducedMotion()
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
      <div className="mt-5 flex h-[150px] items-stretch gap-[3px] lg:h-auto lg:min-h-[150px] lg:flex-1">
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
              <motion.div
                initial={{ height: reduce ? `${(p / MAXP) * 100}%` : 0 }}
                whileInView={{ height: `${(p / MAXP) * 100}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: h * 0.02, ease: [0.22, 1, 0.36, 1] }}
                className={`w-full rounded-t-sm ${color}`}
              />
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex justify-between text-xs text-white/60">
        <span>00:00</span>
        <span>06:00</span>
        <span>12:00</span>
        <span>18:00</span>
        <span>23:00</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-white/65">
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
            <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-stretch gap-2 sm:mt-6 sm:items-center sm:gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] px-2 py-4 text-center sm:p-5">
                <p className="grid min-h-8 place-items-center text-xs text-white/70 sm:min-h-0">{energyStorage.miniCase.before.label}</p>
                <p className="mt-3 font-display text-3xl font-bold text-white/70">{energyStorage.miniCase.before.self}</p>
                <p className="text-xs text-white/65">{energyStorage.miniCase.before.selfLabel}</p>
                <p className="mt-3 font-display text-xl font-bold text-white/70">{energyStorage.miniCase.before.bill}</p>
                <p className="text-xs text-white/65">{energyStorage.miniCase.before.billLabel}</p>
              </div>
              <div className="grid place-items-center text-gold-300">
                <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="rounded-2xl border border-gold-400/30 bg-gold-400/10 px-2 py-4 text-center sm:p-5">
                <p className="grid min-h-8 place-items-center text-xs text-gold-200/90 sm:min-h-0">{energyStorage.miniCase.after.label}</p>
                <p className="mt-3 font-display text-3xl font-extrabold text-gradient">{energyStorage.miniCase.after.self}</p>
                <p className="text-xs text-white/60">{energyStorage.miniCase.after.selfLabel}</p>
                <p className="mt-3 font-display text-xl font-extrabold text-gradient">{energyStorage.miniCase.after.bill}</p>
                <p className="text-xs text-white/60">{energyStorage.miniCase.after.billLabel}</p>
              </div>
            </div>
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
          <p className="mt-3 text-xs text-white/55">Bezpłatnie, bez zobowiązań — wynik w 60 sekund.</p>
        </Reveal>
      </div>
    </section>
  )
}
