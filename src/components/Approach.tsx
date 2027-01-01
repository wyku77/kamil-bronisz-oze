import { useState } from 'react'
import { Check, ChevronDown, X } from 'lucide-react'
import { approach } from '../data/content'
import { Reveal } from './ui/Reveal'
// Ikony 3D nagłówków kolumn. Akwizytor jest celowo w chłodnej szarości (bez złota),
// konsultant w złocie — kontrast widać, zanim ktoś przeczyta listy.
import ikonaAkwizytor from '../assets/grafiki/ikony/akwizytor.webp'
import ikonaKonsultant from '../assets/grafiki/ikony/konsultant.webp'

export function Approach() {
  // Na telefonie tabela jest zwinięta pod przyciskiem (od sm zawsze widoczna)
  const [showTable, setShowTable] = useState(false)

  return (
    <section id="dlaczego-ja" className="section relative overflow-hidden bg-ink-950">
      <div className="pointer-events-none absolute -right-24 top-1/3 h-80 w-80 rounded-full bg-brand-500/10 blur-3xl" />
      <div className="container-px relative">
        <Reveal className="max-w-2xl sm:mx-auto sm:text-center">
          <span className="eyebrow">{approach.eyebrow}</span>
          <h2 className="mt-5 h-section text-white">{approach.title}</h2>
          <p className="lead mt-4 sm:mt-5">{approach.lead}</p>
        </Reveal>

        {/* Kontrast: akwizytor vs konsultant */}
        <div className="mx-auto mt-8 grid max-w-4xl gap-3 sm:mt-12 sm:grid-cols-2 sm:gap-5">
          <Reveal direction="right" className="rounded-3xl border border-white/10 bg-white/[0.02] p-5 sm:p-6">
            <p className="flex items-center gap-3 font-display text-lg font-bold text-white/80">
              <img
                loading="lazy"
                decoding="async"
                src={ikonaAkwizytor}
                width={56}
                height={56}
                alt=""
                className="-my-1 h-14 w-14 shrink-0 drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]"
              />
              {approach.bad.title}
            </p>
            <ul className="mt-4 space-y-3">
              {approach.bad.items.map((it) => (
                <li key={it} className="flex items-start gap-3 text-sm text-white/70">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-red-500/15 text-red-400">
                    <X className="h-3 w-3" />
                  </span>
                  {it}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal
            direction="left"
            className="rounded-3xl border border-gold-400/30 bg-gradient-to-br from-gold-400/10 to-ink-900 p-5 shadow-glow-gold sm:p-6"
          >
            <p className="flex items-center gap-3 font-display text-lg font-bold text-white">
              <img
                loading="lazy"
                decoding="async"
                src={ikonaKonsultant}
                width={56}
                height={56}
                alt=""
                className="-my-1 h-14 w-14 shrink-0 drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]"
              />
              {approach.good.title}
            </p>
            <ul className="mt-4 space-y-3">
              {approach.good.items.map((it) => (
                <li key={it} className="flex items-start gap-3 text-sm text-white/80">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500/20 text-emerald-300">
                    <Check className="h-3 w-3" />
                  </span>
                  {it}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* Tabela porównawcza */}
        <Reveal className="mx-auto mt-4 max-w-4xl sm:mt-10">
          <button
            type="button"
            onClick={() => setShowTable((v) => !v)}
            aria-expanded={showTable}
            aria-controls="porownanie-pv"
            className="flex min-h-11 w-full items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/[0.03] px-4 py-3 text-left text-sm font-semibold text-gold-300 sm:hidden"
          >
            Porównaj: sama fotowoltaika a fotowoltaika z magazynem
            <ChevronDown className={`h-5 w-5 shrink-0 transition-transform ${showTable ? 'rotate-180' : ''}`} />
          </button>
          <div id="porownanie-pv" className={showTable ? '' : 'hidden sm:block'}>
          <h3 className="hidden text-center font-display text-lg font-bold text-white sm:block">{approach.table.title}</h3>
          <div className="mt-3 overflow-hidden rounded-2xl sm:mt-5 border border-white/10">
            <table className="w-full border-collapse text-[13px] max-[359px]:text-xs sm:text-sm">
              <thead>
                <tr className="bg-white/[0.04] text-left">
                  <th className="px-2.5 py-3 max-[359px]:px-1.5 sm:px-4 font-medium text-white/60">{approach.table.head[0] || <span className="sr-only">Cecha</span>}</th>
                  <th className="px-2.5 py-3 max-[359px]:px-1.5 sm:px-4 text-center font-medium text-white/60">{approach.table.head[1]}</th>
                  <th className="px-2.5 py-3 max-[359px]:px-1.5 sm:px-4 text-center font-semibold text-gold-300">{approach.table.head[2]}</th>
                </tr>
              </thead>
              <tbody>
                {approach.table.rows.map((r, i) => (
                  <tr key={r.label} className={i % 2 ? 'bg-white/[0.015]' : ''}>
                    <td className="px-2.5 py-3 max-[359px]:px-1.5 sm:px-4 text-white/75">{r.label}</td>
                    <td className="px-2.5 py-3 max-[359px]:px-1.5 sm:px-4 text-center text-white/60">{r.pv}</td>
                    <td className="px-2.5 py-3 max-[359px]:px-1.5 sm:px-4 text-center font-medium text-gold-200">{r.full}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
