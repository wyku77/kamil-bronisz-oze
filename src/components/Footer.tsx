import { Facebook, Globe, Instagram, Linkedin, Mail, MapPin, MessageCircle, Phone, Youtube } from 'lucide-react'
import { nav, site, serviceArea } from '../data/content'
import { Logo } from './ui/Logo'

const socialLinks = [
  { key: 'facebook', icon: Facebook, label: 'Facebook', hover: 'hover:bg-[#1877F2]' },
  { key: 'instagram', icon: Instagram, label: 'Instagram', hover: 'hover:bg-[#E4405F]' },
  { key: 'linkedin', icon: Linkedin, label: 'LinkedIn', hover: 'hover:bg-[#0A66C2]' },
  { key: 'youtube', icon: Youtube, label: 'YouTube', hover: 'hover:bg-[#FF0000]' },
] as const

type FooterProps = {
  /** Opis pod logo. */
  about?: string
  /** Linki w kolumnie „Nawigacja". */
  items?: { label: string; href: string }[]
  /** Odnośnik do drugiej strony (na końcu listy „Nawigacja"). */
  crossLink?: { label: string; href: string }
  ctaHref?: string
  logoHref?: string
  /** Dodatkowe zastrzeżenie na dole (np. warunki programu określa NFOŚiGW). */
  disclaimer?: string
}

const defaultAbout = `${site.tagline} Projektuję inteligentne systemy: magazyny energii z AI, fotowoltaika, zarządzanie energią domu (HEMS) i taryfy dynamiczne — dla domów i firm.`

export function Footer({
  about = defaultAbout,
  items = nav,
  crossLink = { label: 'Czyste Powietrze', href: 'czyste-powietrze.html' },
  ctaHref = '#kontakt',
  logoHref,
  disclaimer,
}: FooterProps = {}) {
  const year = new Date().getFullYear()
  const socials = socialLinks.filter((s) => site.social[s.key])

  return (
    <footer className="border-t border-white/10 bg-ink-900 text-white/70">
      <div className="container-px pt-12 pb-28 sm:pt-16 sm:pb-24 xl:pb-16">
        <div className="grid gap-8 sm:gap-10 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1.2fr]">
          {/* Marka */}
          <div>
            <Logo href={logoHref} />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70">{about}</p>
            <div className="mt-5 flex gap-3">
              <a
                href={site.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="grid h-11 w-11 place-items-center rounded-xl bg-white/5 transition-colors hover:bg-[#25D366] hover:text-ink-950"
              >
                <MessageCircle className="h-5 w-5" />
              </a>
              {socials.map((s) => (
                <a
                  key={s.key}
                  href={site.social[s.key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className={`grid h-11 w-11 place-items-center rounded-xl bg-white/5 transition-colors hover:text-white ${s.hover}`}
                >
                  <s.icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Nawigacja */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">Nawigacja</h3>
            <ul className="mt-2 grid grid-cols-2 text-sm sm:mt-4 lg:block lg:space-y-2.5">
              {items.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="flex min-h-11 items-center transition-colors hover:text-gold-300 lg:inline">
                    {n.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={crossLink.href} className="flex min-h-11 items-center transition-colors hover:text-gold-300 lg:inline">
                  {crossLink.label}
                </a>
              </li>
            </ul>
          </div>

          {/* Kontakt */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">Kontakt</h3>
            <ul className="mt-2 text-sm sm:mt-4 lg:space-y-3">
              <li>
                <a href={site.phoneHref} className="flex min-h-11 items-center gap-2.5 transition-colors hover:text-gold-300 lg:min-h-0">
                  <Phone className="h-4 w-4 text-gold-400" /> {site.phone}
                </a>
              </li>
              <li>
                <a href={site.emailHref} className="flex min-h-11 items-center gap-2.5 transition-colors hover:text-gold-300 lg:min-h-0">
                  <Mail className="h-4 w-4 text-gold-400" /> {site.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5 pt-2 lg:pt-0">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" /> {site.area}
              </li>
            </ul>
            <a href={ctaHref} className="btn-primary mt-5 min-h-[44px] !py-2.5 !text-sm">
              Bezpłatna analiza
            </a>
          </div>
        </div>

        <p className="mt-10 border-t border-white/10 pt-6 text-sm leading-relaxed text-white/45">
          <span className="font-medium text-white/60">Obszar działania:</span>{' '}
          {serviceArea.cities.join(' · ')} — całe województwo lubelskie. Analiza online w całej Polsce.
          <br />
          <span className="font-medium text-white/60">Realizacja instalacji:</span> firma{' '}
          <a
            href="https://www.begolden.com.pl/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-white/25 underline-offset-2 transition-colors hover:text-gold-300"
          >
            Begolden
          </a>{' '}
          — {site.name} jest jej konsultantem energetycznym.
          {disclaimer && (
            <>
              <br />
              {disclaimer}
            </>
          )}
        </p>

        {/* sm:pr-20 — miejsce na dymek WhatsApp, który na końcu strony zakrywał „RODO" */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-sm text-white/60 sm:flex-row sm:pr-20 min-[1440px]:pr-0">
          {/* Rok może się różnić od roku z dnia publikacji strony — React sam go wtedy poprawia */}
          <p suppressHydrationWarning>
            © {year} {site.name} — {site.role}.
          </p>
          <div className="flex gap-5 max-lg:[&>a]:flex max-lg:[&>a]:min-h-11 max-lg:[&>a]:items-center">
            <a href="polityka-prywatnosci.html" className="transition-colors hover:text-gold-300">
              Polityka prywatności
            </a>
            <a href="polityka-prywatnosci.html#rodo" className="transition-colors hover:text-gold-300">
              RODO
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
