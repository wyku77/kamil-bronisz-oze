import { useState } from 'react'
import { CheckCircle2, ChevronDown, Clock, Facebook, Instagram, Linkedin, Mail, MessageCircle, Phone, Youtube } from 'lucide-react'
import { about, site } from '../data/content'
import { Reveal } from './ui/Reveal'
import { Icon } from './ui/Icon'
import { SmartImage } from './ui/SmartImage'

const socialLinks = [
  { key: 'facebook', icon: Facebook, label: 'Facebook' },
  { key: 'instagram', icon: Instagram, label: 'Instagram' },
  { key: 'linkedin', icon: Linkedin, label: 'LinkedIn' },
  { key: 'youtube', icon: Youtube, label: 'YouTube' },
] as const

export function About() {
  const socials = socialLinks.filter((s) => site.social[s.key])
  // Na telefonie widać pierwszy akapit, drugi po „Czytaj więcej" (od sm zawsze całość)
  const [more, setMore] = useState(false)

  return (
    <section id="o-mnie" className="section relative overflow-hidden bg-ink-950">
      <div className="pointer-events-none absolute -left-20 top-1/4 h-80 w-80 rounded-full bg-gold-400/10 blur-3xl" />

      <div className="container-px relative grid items-center gap-8 sm:gap-12 lg:grid-cols-[0.85fr_1.15fr]">
        {/* Zdjęcie + karty — od sm. Na telefonie zamiast dużego zdjęcia jest wizytówka pod nagłówkiem. */}
        <Reveal direction="right" className="relative mx-auto hidden w-full max-w-sm sm:block">
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10 shadow-2xl ring-1 ring-gold-400/20">
            <SmartImage
              src={about.photo}
              alt={`${about.name} — ${about.role}`}
              className="h-[460px] w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <p className="font-display text-2xl font-bold text-white">{about.name}</p>
              <p className="text-sm text-gold-300">{about.role}</p>
            </div>
          </div>

          {/* Karta — czas odpowiedzi */}
          <div className="absolute -right-3 bottom-28 flex items-center gap-2 rounded-2xl border border-white/15 bg-ink-900/80 px-4 py-3 backdrop-blur-xl">
            <Clock className="h-4 w-4 text-gold-300" />
            <div className="leading-tight">
              <p className="text-sm text-white/60">Kontakt</p>
              <p className="text-sm font-bold text-white">w ciągu 1 h</p>
            </div>
          </div>
        </Reveal>

        {/* Treść */}
        <Reveal direction="left">
          <span className="eyebrow">{about.eyebrow}</span>
          <h2 className="mt-5 h-section text-white">
            Twój konsultant od <span className="text-gradient">magazynów energii</span> i zarządzania energią
          </h2>

          {/* Wizytówka — tylko telefon */}
          <div className="mt-5 flex items-center gap-4 sm:hidden">
            <SmartImage
              src={about.photo}
              alt={`${about.name} — ${about.role}`}
              className="h-24 w-24 shrink-0 rounded-2xl object-cover object-top ring-1 ring-gold-400/30"
            />
            <div>
              <p className="font-display text-xl font-bold text-white">{about.name}</p>
              <p className="text-sm text-gold-300">{about.role}</p>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-white/70">
                <Clock className="h-4 w-4 text-gold-300" /> Kontakt w ciągu 1 h
              </p>
            </div>
          </div>

          <p className="mt-4 text-base leading-relaxed text-white/75 sm:mt-5 sm:text-lg">{about.lead}</p>

          <div className="mt-3 space-y-3 text-white/65 sm:mt-5">
            {about.paragraphs.map((p, i) => (
              <p key={p} className={`leading-relaxed ${i > 0 && !more ? 'hidden sm:block' : ''}`}>
                {p}
              </p>
            ))}
          </div>
          {about.paragraphs.length > 1 && !more && (
            <button
              type="button"
              onClick={() => setMore(true)}
              aria-expanded={more}
              className="mt-1 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-gold-300 sm:hidden"
            >
              Czytaj więcej o mnie <ChevronDown className="h-4 w-4" />
            </button>
          )}

          {/* Wyróżniki specjalizacji */}
          <ul className="mt-3 grid grid-cols-2 gap-2 sm:mt-7 sm:gap-3">
            {about.highlights.map((h) => (
              <li key={h.label} className="flex flex-col items-start gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 sm:flex-row sm:items-center sm:gap-3 sm:px-4">
                {h.image ? (
                  <img
                    loading="lazy"
                    decoding="async"
                    src={h.image}
                    width={44}
                    height={44}
                    alt=""
                    className="-ml-1 h-10 w-10 shrink-0 sm:-my-1 sm:ml-0 sm:h-11 sm:w-11 drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]"
                  />
                ) : (
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gold-400/15 text-gold-300">
                    <Icon name={h.icon} className="h-5 w-5" />
                  </span>
                )}
                <span className="text-sm font-medium leading-snug text-white/80">{h.label}</span>
              </li>
            ))}
          </ul>

          {/* Kontakt + social — od sm. Na telefonie „Zadzwoń" i WhatsApp są stale w dolnym pasku,
              e-mail w sekcji Kontakt, a Facebook w stopce. */}
          <div className="mt-8 hidden flex-wrap items-center gap-3 sm:flex">
            <a href={site.phoneHref} className="btn-primary min-h-11 !py-2.5 !text-sm">
              <Phone className="h-4 w-4" /> {site.phone}
            </a>
            <a
              href={site.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline min-h-11 !py-2.5 !text-sm"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
            <a href={site.emailHref} className="btn-ghost min-h-11 !py-2.5 !text-sm">
              <Mail className="h-4 w-4" /> E-mail
            </a>

            {socials.length > 0 && (
              <div className="flex gap-2 sm:ml-auto">
                {socials.map((s) => (
                  <a
                    key={s.key}
                    href={site.social[s.key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/70 transition-colors hover:border-gold-400/40 hover:text-gold-300"
                  >
                    <s.icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <p className="mt-5 hidden items-center gap-2 text-sm text-white/65 sm:flex">
            <CheckCircle2 className="h-4 w-4 text-gold-300" />
            {about.badges.join(' • ')}
          </p>
        </Reveal>
      </div>
    </section>
  )
}
