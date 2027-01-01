import { AlertTriangle, ArrowRight, CalendarCheck, Check, Info } from 'lucide-react'
import { cpFinancing, cpHero, cpLevels, cpProcess, cpSources } from '../data/cp'
import { Reveal } from '../components/ui/Reveal'
import { CtaBand, SectionHead, rich } from './ui'

/** Na telefonie jedna karta z wierszami (osobne karty zajmowały dużo miejsca), od sm siatka kart. */
const KARTA_NA_TELEFONIE =
  'mt-6 divide-y divide-white/10 rounded-3xl border border-white/10 bg-white/[0.03] px-4 sm:mt-10 sm:grid sm:gap-5 sm:divide-y-0 sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0'

/** Co możesz sfinansować (#finansowanie) — z opisem programu przeniesionym z pierwszego ekranu. */
export function Financing() {
  return (
    <section id="finansowanie" className="section relative overflow-hidden bg-ink-900">
      <div className="pointer-events-none absolute inset-0 bg-mesh-gold opacity-60" />
      <div className="container-px relative">
        <SectionHead eyebrow={cpFinancing.eyebrow} title={cpFinancing.title} top>
          <p className="text-base sm:text-lg">{rich(cpHero.programText, 'font-semibold text-white/90')}</p>
        </SectionHead>

        {/* Telefon: jedna karta z sześcioma wierszami; od sm osobne karty */}
        <div className={`${KARTA_NA_TELEFONIE} sm:grid-cols-2 lg:grid-cols-3`}>
          {cpFinancing.items.map((b, i) => (
            <Reveal as="article" key={b.title} delay={i * 0.05} className="group flex gap-3.5 py-4 sm:card sm:card-hover sm:gap-4 sm:p-7">
              <img
                loading="lazy"
                decoding="async"
                src={b.img}
                width={60}
                height={60}
                alt=""
                className="-ml-1 h-12 w-12 shrink-0 drop-shadow-[0_10px_16px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:scale-105 sm:-mt-1 sm:h-[60px] sm:w-[60px]"
              />
              <div>
                <h3 className="font-display text-base font-bold text-white sm:text-lg">{b.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-white/65 sm:mt-1.5 sm:text-[15px]">{b.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-6 flex items-start gap-2 text-sm text-white/60">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
          {cpFinancing.lead}
        </Reveal>
      </div>
    </section>
  )
}

/** Na co wymienić stary piec? (#zrodla) */
export function Sources() {
  return (
    <section id="zrodla" className="section relative overflow-hidden bg-ink-950">
      <div className="pointer-events-none absolute inset-0 bg-grid-pattern bg-[length:48px_48px] opacity-[0.4] [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]" />
      <div className="container-px relative">
        <SectionHead eyebrow={cpSources.eyebrow} title={cpSources.title}>
          {cpSources.lead}
        </SectionHead>

        <div className="mt-6 grid gap-4 sm:mt-10 md:grid-cols-3 md:gap-5">
          {cpSources.items.map((s, i) => (
            <Reveal as="article" key={s.title} delay={i * 0.06} className="card card-hover flex flex-col overflow-hidden">
              {/* Telefon: ilustracja obok nazwy (karta o ok. 1/3 niższa); od md ilustracja nad treścią */}
              <div className="flex items-center gap-4 p-4 pb-0 md:block md:p-0">
                <div className="relative h-20 w-20 shrink-0 rounded-2xl bg-[radial-gradient(60%_70%_at_50%_60%,rgba(212,160,23,0.16),transparent_70%)] md:h-56 md:w-auto md:rounded-none">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={s.img}
                    width={480}
                    height={573}
                    alt={s.alt}
                    className="h-full w-full object-contain py-1.5 drop-shadow-[0_18px_24px_rgba(0,0,0,0.5)] md:py-4"
                  />
                </div>
                <div className="md:px-6 md:pt-4">
                  <h3 className="font-display text-xl font-bold text-white">{s.title}</h3>
                  <p className="mt-1 text-sm font-medium text-gold-300">{s.for}</p>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-4 pt-0 md:p-6 md:pt-0">
                <ul className="mt-3 space-y-1.5 text-[15px] text-white/75 md:mt-4 md:space-y-2">
                  {s.plus.map((p) => (
                    <li key={p} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      {p}
                    </li>
                  ))}
                  {s.warn.map((p) => (
                    <li key={p} className="flex items-start gap-2.5 text-white/60">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400/90" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>

        <CtaBand {...cpSources.band} label="cp_zrodla_band" whatsapp />
      </div>
    </section>
  )
}

/** Progi dochodowe i poziomy dotacji (#poziomy) + informacja o naborze. */
export function Levels() {
  const [poziom, dochod, dotacja] = cpLevels.columns
  return (
    <section id="poziomy" className="section relative overflow-hidden bg-ink-900">
      <div className="pointer-events-none absolute -right-24 top-10 h-80 w-80 rounded-full bg-gold-400/10 blur-3xl" />
      <div className="container-px relative">
        <SectionHead eyebrow={cpLevels.eyebrow} title={cpLevels.title}>
          {rich(cpLevels.lead, 'font-semibold text-white/90')}
        </SectionHead>

        <Reveal className="mt-6 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] sm:mt-10">
          <table className="w-full text-left">
            <caption className="sr-only">Progi dochodowe i poziomy dotacji w programie Czyste Powietrze</caption>
            <thead>
              <tr className="border-b border-white/10 text-xs font-semibold uppercase tracking-wider text-white/60">
                <th scope="col" className="px-4 py-3 sm:px-7">
                  {poziom}
                  <span className="sm:hidden"> i dochód</span>
                </th>
                <th scope="col" className="hidden px-4 py-3 sm:table-cell">
                  {dochod}
                </th>
                <th scope="col" className="px-4 py-3 text-right sm:px-7">
                  {dotacja}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {cpLevels.rows.map((l) => (
                <tr key={l.tag}>
                  <th scope="row" className="px-4 py-4 align-top font-normal sm:px-7 sm:py-5 sm:align-middle">
                    <span className="flex items-center gap-4 font-display text-base font-bold text-white sm:text-lg">
                      <img
                        loading="lazy"
                        decoding="async"
                        src={l.img}
                        width={56}
                        height={56}
                        alt=""
                        className="hidden h-14 w-14 shrink-0 drop-shadow-[0_10px_16px_rgba(0,0,0,0.45)] sm:block"
                      />
                      {l.tag}
                    </span>
                    {/* Telefon: dochód pod nazwą poziomu zamiast osobnej, wąskiej kolumny */}
                    <span className="mt-1 block text-[15px] leading-snug text-white/85 sm:hidden">{l.income}</span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-white/60 sm:hidden">{l.extra}</span>
                  </th>
                  <td className="hidden px-4 py-5 sm:table-cell">
                    <span className="block text-white/90">{l.income}</span>
                    <span className="mt-0.5 block text-sm text-white/60">{l.extra}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-right align-top font-display text-xl font-extrabold text-gradient sm:px-7 sm:py-5 sm:align-middle sm:text-3xl">
                    {l.amt}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>

        <div className="mt-5 grid gap-4 lg:grid-cols-2 lg:gap-5">
          <Reveal className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-[15px] leading-relaxed text-white/75 sm:p-5">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" />
            <p>{rich(cpLevels.note)}</p>
          </Reveal>
          <Reveal className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-[15px] leading-relaxed text-white/75 sm:p-5">
            <CalendarCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" />
            <p>
              <strong className="font-semibold text-white">{cpLevels.deadline.title}.</strong> {rich(cpLevels.deadline.text)}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/** Jak wygląda współpraca — krok po kroku (6 kroków). */
export function CpProcess() {
  return (
    <section id="wspolpraca" className="section relative overflow-hidden bg-ink-950">
      <div className="pointer-events-none absolute inset-0 bg-grid-pattern bg-[length:48px_48px] opacity-[0.4] [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]" />
      <div className="container-px relative">
        <SectionHead eyebrow={cpProcess.eyebrow} title={cpProcess.title}>
          {cpProcess.lead}
        </SectionHead>

        <div className={`${KARTA_NA_TELEFONIE} sm:grid-cols-2 lg:grid-cols-3`}>
          {cpProcess.steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.06} className="flex items-start gap-3.5 py-4 sm:card sm:h-full sm:gap-4 sm:p-6">
              <img
                loading="lazy"
                decoding="async"
                src={s.img}
                width={54}
                height={54}
                alt=""
                className="-ml-1 h-12 w-12 shrink-0 drop-shadow-[0_10px_16px_rgba(0,0,0,0.45)] sm:h-14 sm:w-14"
              />
              <div>
                <h3 className="font-display text-base font-bold leading-snug text-white sm:text-lg">
                  <span className="text-gold-300">{i + 1}. </span>
                  {s.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-white/65 sm:mt-1.5">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Na telefonie bez przycisku: „Sprawdź dotację" jest stale w dolnym pasku */}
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
