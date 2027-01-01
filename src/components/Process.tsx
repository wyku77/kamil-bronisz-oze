import { ArrowRight } from 'lucide-react'
import { process } from '../data/content'
import { Reveal } from './ui/Reveal'
import { Icon } from './ui/Icon'

export function Process() {
  return (
    <section id="wspolpraca" className="section relative overflow-hidden bg-ink-900">
      <div className="pointer-events-none absolute inset-0 bg-grid-pattern bg-[length:48px_48px] opacity-[0.4] [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]" />

      <div className="container-px relative">
        <Reveal className="section-head-split">
          <div>
            <span className="eyebrow">{process.eyebrow}</span>
            <h2 className="mt-5 h-section text-white">{process.title}</h2>
          </div>
          <p className="lead">{process.lead}</p>
        </Reveal>

        {/* Telefon: jedna karta z czterema krokami (osobne karty zajmowały ok. 1,6 ekranu). Od sm osobne karty. */}
        <div className="mt-6 rounded-3xl max-sm:divide-y max-sm:divide-white/10 border border-white/10 bg-white/[0.03] px-4 sm:mt-10 sm:grid sm:gap-5 sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0 md:grid-cols-2 lg:grid-cols-4">
          {process.steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.08} className="relative">
              <div className="flex h-full items-start gap-3.5 py-4 sm:card sm:block sm:p-7">
                <div className="flex shrink-0 items-center justify-between">
                  {s.image ? (
                    <img
                      loading="lazy"
                      decoding="async"
                      src={s.image}
                      width={64}
                      height={64}
                      alt=""
                      className="-ml-1 h-12 w-12 drop-shadow-[0_10px_16px_rgba(0,0,0,0.45)] sm:-my-1.5 sm:-ml-1.5 sm:h-16 sm:w-16"
                    />
                  ) : (
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold-400 text-ink-950">
                      <Icon name={s.icon} className="h-6 w-6" />
                    </span>
                  )}
                  <span className="hidden font-display text-4xl font-extrabold text-white/10 sm:inline">{s.n}</span>
                </div>
                <div>
                  <h3 className="font-display text-base font-bold leading-snug text-white sm:mt-5 sm:text-lg">
                    <span className="text-gold-300 sm:hidden">{i + 1}. </span>
                    {s.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-white/65 sm:mt-2.5">{s.text}</p>
                </div>
              </div>

              {/* Strzałka między krokami (desktop) */}
              {i < process.steps.length - 1 && (
                <span className="absolute -right-4 top-1/2 z-10 hidden -translate-y-1/2 text-gold-400/60 lg:block">
                  <ArrowRight className="h-6 w-6" />
                </span>
              )}
            </Reveal>
          ))}
        </div>

        {/* Na telefonie bez przycisku: „Zostaw numer" jest stale w dolnym pasku, a zaraz niżej jest kalkulator */}
        <Reveal className="mt-10 hidden text-center sm:block">
          <a href="#zostaw-numer" className="btn-primary group">
            Zacznij od bezpłatnej analizy
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
        </Reveal>
      </div>
    </section>
  )
}
