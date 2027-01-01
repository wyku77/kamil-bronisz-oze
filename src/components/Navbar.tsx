import { useEffect, useRef, useState } from 'react'
import { Leaf, Menu, Phone, X, type LucideIcon } from 'lucide-react'
import { nav, site } from '../data/content'
import { Logo } from './ui/Logo'
import { track } from '../lib/analytics'
import { useZnikanie } from '../lib/ruch'

type NavItem = { label: string; href: string }

type NavbarProps = {
  /** Linki w pasku (komputer). */
  items?: NavItem[]
  /** Linki w menu mobilnym — domyślnie te same co w pasku. */
  mobileItems?: NavItem[]
  /** Złota plakietka z odnośnikiem do drugiej strony (Czyste Powietrze ⇄ magazyny energii). */
  pill?: { href: string; label: string; mobileLabel: string; icon: LucideIcon; track: string }
  /** Dokąd prowadzi „Bezpłatna analiza" w pasku na komputerze. */
  ctaHref?: string
  logoHref?: string
}

const defaultPill: NonNullable<NavbarProps['pill']> = {
  href: 'czyste-powietrze.html',
  label: 'Czyste Powietrze',
  mobileLabel: 'Czyste Powietrze — dotacja',
  icon: Leaf,
  track: 'navbar_czyste_powietrze',
}

export function Navbar({ items = nav, mobileItems, pill = defaultPill, ctaHref = '#kontakt', logoHref }: NavbarProps = {}) {
  const PillIcon = pill.icon
  const menuItems = mobileItems ?? items
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const menuNaStronie = useZnikanie(open, 220)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const menuRef = useRef<HTMLDivElement>(null)
  const openButtonRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  /** Krzyżyk, tło i Esc: klawiatura wraca na przycisk menu. Po kliknięciu linku — nie, bo klient idzie do sekcji. */
  const closeAndReturn = () => {
    setOpen(false)
    requestAnimationFrame(() => openButtonRef.current?.focus({ preventScroll: true }))
  }

  // Otwarte menu: strona pod spodem stoi i jest niedostępna dla klawiatury i czytnika ekranu, Esc zamyka.
  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus({ preventScroll: true })
    // „inert" przez setAttribute, bo React 18 nie zna tego atrybutu
    const rest = [...(menuRef.current?.parentElement?.children ?? [])].filter((el) => el !== menuRef.current)
    rest.forEach((el) => el.setAttribute('inert', ''))
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeAndReturn()
    window.addEventListener('keydown', onKey)
    // Obrót tabletu albo szersze okno: od xl menu znika, więc musi się też zamknąć — inaczej strona stała zablokowana.
    const szeroko = window.matchMedia('(min-width: 1280px)')
    const onSzeroko = () => szeroko.matches && setOpen(false)
    szeroko.addEventListener('change', onSzeroko)
    return () => {
      document.body.style.overflow = ''
      rest.forEach((el) => el.removeAttribute('inert'))
      window.removeEventListener('keydown', onKey)
      szeroko.removeEventListener('change', onSzeroko)
    }
  }, [open])

  return (
    <>
    <header
      className={`naglowek fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${
        scrolled
          ? 'border-white/10 bg-ink-950/85 py-2 shadow-card backdrop-blur-xl'
          : 'border-transparent bg-transparent py-3.5'
      }`}
    >
      <nav className="container-px flex items-center justify-between">
        <Logo href={logoHref} />

        <div className="hidden items-center gap-0.5 xl:flex">
          <a
            href={pill.href}
            onClick={() => track.ctaClick(pill.track)}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-2 text-sm font-semibold text-gold-300 transition-colors hover:bg-gold-400/20"
          >
            <PillIcon className="h-4 w-4 shrink-0" />
            {pill.label}
          </a>
          {items.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 xl:flex">
          <a
            href={site.phoneHref}
            onClick={() => track.ctaClick('navbar_phone')}
            className="flex items-center gap-2 whitespace-nowrap text-sm font-semibold text-white transition-colors hover:text-gold-300"
          >
            <Phone className="h-4 w-4 shrink-0 text-gold-400" />
            {site.phone}
          </a>
          <a
            href={ctaHref}
            onClick={() => track.ctaClick('navbar_cta')}
            className="btn-primary whitespace-nowrap !py-2.5 !text-sm"
          >
            Bezpłatna analiza
          </a>
        </div>

        <button
          ref={openButtonRef}
          type="button"
          onClick={() => setOpen(true)}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/15 text-white xl:hidden"
          aria-label="Otwórz menu"
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-controls={open ? 'menu-mobilne' : undefined}
        >
          <Menu className="h-5 w-5" />
        </button>
      </nav>
    </header>

      {/* Menu mobilne — poza <header>, bo backdrop-blur paska psuł tło menu (prześwity) */}
      {menuNaStronie && (
        <div
          ref={menuRef}
          id="menu-mobilne"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={`fixed inset-0 z-[60] xl:hidden ${open ? 'animate-pojaw' : 'pointer-events-none animate-zniknij'}`}
        >
          <div className="absolute inset-0 bg-ink-950/90" onClick={closeAndReturn} />
          <div
            className={`absolute right-0 top-0 flex h-full w-[82%] max-w-sm flex-col overflow-y-auto overscroll-contain bg-ink-900 p-6 shadow-2xl ${
              open ? 'animate-wjedz' : 'animate-wyjedz'
            }`}
          >
            <div className="flex items-center justify-between">
              {/* compact: z podpisem logo ściskało przycisk „X" do 20 px i spychało go na krawędź */}
              <div onClick={() => setOpen(false)}>
                <Logo href={logoHref} compact />
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeAndReturn}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/15 text-white"
                aria-label="Zamknij menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Sekcje strony" className="mb-6 mt-8 flex flex-col gap-1">
              <a
                href={pill.href}
                onClick={() => setOpen(false)}
                className="mb-1 flex items-center gap-2 rounded-xl border border-gold-400/30 bg-gold-400/10 px-4 py-3 text-base font-semibold text-gold-300"
              >
                <PillIcon className="h-4 w-4" /> {pill.mobileLabel}
              </a>
              {menuItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-4 py-3 text-base font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-white"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="mt-auto flex flex-col gap-3 border-t border-white/10 pt-6">
              <a href={site.phoneHref} className="flex min-h-11 items-center gap-2 font-semibold text-white">
                <Phone className="h-4 w-4 text-gold-400" />
                {site.phone}
              </a>
              <a href="#zostaw-numer" onClick={() => setOpen(false)} className="btn-primary w-full">
                Umów bezpłatną analizę
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
