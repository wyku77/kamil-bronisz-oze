import { CheckCircle2, MessageCircle, Phone } from 'lucide-react'
import { about, site } from '../data/content'
import { cpAbout } from '../data/cp'
import { Reveal } from '../components/ui/Reveal'
import { SmartImage } from '../components/ui/SmartImage'
import { rich } from './ui'

/** Kto Ci pomoże — układ jak sekcja „O mnie" na stronie głównej + „Dlaczego ja" w kartach pod spodem. */
export function CpAbout() {
  return (
    <section id="o-mnie" className="section relative overflow-hidden bg-ink-900">
      <div className="pointer-events-none absolute -left-20 top-1/4 h-80 w-80 rounded-full bg-gold-400/10 blur-3xl" />

      <div className="container-px relative">
        <div className="grid items-center gap-8 sm:gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          {/* Duże zdjęcie od sm; na telefonie zamiast niego jest wizytówka pod nagłówkiem (jak na stronie głównej) */}
          <Reveal direction="right" className="relative mx-auto hidden w-full max-w-sm sm:block">
            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 shadow-2xl ring-1 ring-gold-400/20">
              <SmartImage
                src={about.photo}
                alt={`${about.name} — ${about.role}`}
                className="h-[440px] w-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="font-display text-2xl font-bold text-white">{about.name}</p>
                <p className="text-sm text-gold-300">{cpAbout.role}</p>
              </div>
            </div>
            {/* Bez plakietki na zdjęciu — zasłaniała twarz (prośba Kamila) */}
          </Reveal>

          <Reveal direction="left">
            <span className="eyebrow">{cpAbout.eyebrow}</span>
            <h2 className="mt-5 h-section text-white">
              Poprowadzę Cię przez <span className="text-gradient">Czyste Powietrze</span> od A do Z
            </h2>
            <div className="mt-5 flex items-center gap-4 sm:hidden">
              <SmartImage
                src={about.photo}
                alt={`${about.name} — ${about.role}`}
                className="h-24 w-24 shrink-0 rounded-2xl object-cover object-top ring-1 ring-gold-400/30"
              />
              <div>
                <p className="font-display text-xl font-bold text-white">{about.name}</p>
                <p className="text-sm text-gold-300">{cpAbout.role}</p>
              </div>
            </div>
            <div className="mt-4 space-y-3 text-base leading-relaxed text-white/75 sm:mt-5 sm:space-y-4 sm:text-lg">
              {cpAbout.paragraphs.map((p) => (
                <p key={p}>{rich(p)}</p>
              ))}
            </div>

            {/* Na telefonie „Zadzwoń" i WhatsApp są stale w dolnym pasku */}
            <div className="mt-8 hidden flex-wrap items-center gap-3 sm:flex">
              <a href={site.phoneHref} className="btn-primary !py-2.5 !text-sm">
                <Phone className="h-4 w-4" /> {site.phone}
              </a>
              <a
                href={site.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline !py-2.5 !text-sm"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
            </div>
            <p className="mt-5 hidden items-center gap-2 text-sm text-white/65 sm:flex">
              <CheckCircle2 className="h-4 w-4 text-gold-300" />
              {cpAbout.proof}
            </p>
          </Reveal>
        </div>

        {/* Dlaczego ja: telefon — jedna karta z wierszami, od sm osobne karty */}
        <div className="mt-6 rounded-3xl max-sm:divide-y max-sm:divide-white/10 border border-white/10 bg-white/[0.03] px-4 sm:mt-12 sm:grid sm:grid-cols-2 sm:gap-5 sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0 lg:grid-cols-4">
          {cpAbout.why.map((w, i) => (
            <Reveal as="article" key={w.title} delay={i * 0.06} className="flex gap-3.5 py-4 sm:card sm:card-hover sm:block sm:p-6">
              <img
                loading="lazy"
                decoding="async"
                src={w.img}
                width={50}
                height={50}
                alt=""
                className="-ml-1 h-12 w-12 shrink-0 drop-shadow-[0_10px_16px_rgba(0,0,0,0.45)] sm:ml-0"
              />
              <div>
                <h3 className="font-display text-base font-bold leading-snug text-white sm:mt-4 sm:text-lg">{w.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-white/65 sm:mt-1.5 sm:text-[15px]">{w.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
