import { useEffect, useState } from 'react'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { Benefits } from './components/Benefits'
import { SectionCTA } from './components/SectionCTA'
import { EnergyStorage } from './components/EnergyStorage'
import { Process } from './components/Process'
import { About } from './components/About'
import { Approach } from './components/Approach'
import { Calculator } from './components/calculator/Calculator'
import { Testimonials } from './components/Testimonials'
import { FAQ } from './components/FAQ'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
import { FloatingActions } from './components/FloatingActions'
import { ExitIntent } from './components/ExitIntent'
import { ConsentBanner } from './components/ConsentBanner'
import { MobileCTA } from './components/MobileCTA'
import { DesktopCTA } from './components/DesktopCTA'
import { SubsidyDeadline } from './components/SubsidyDeadline'
import { Brands } from './components/Brands'
import { sectionCtas } from './data/content'
import { przewinDoKotwicy } from './lib/hashScroll'
import type { KnownContact } from './lib/klient'

export default function App() {
  useEffect(przewinDoKotwicy, [])
  // Dane podane w kalkulatorze są już wpisane w formularzu kontaktowym i odwrotnie — nie pytamy dwa razy o to samo.
  const [zKalkulatora, setZKalkulatora] = useState<KnownContact | null>(null)
  const [zKontaktu, setZKontaktu] = useState<KnownContact | null>(null)

  return (
    <>
      <a
        href="#top"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-gold-400 focus:px-4 focus:py-2 focus:font-semibold focus:text-ink-950"
      >
        Przejdź do treści
      </a>
      <Navbar />
      <main>
        <Hero />
        <Brands />
        <Benefits />
        <Approach />
        <SubsidyDeadline />
        {/* Na telefonie bez tego paska: wypadał tuż pod przyciskiem z paska dotacji (dwa złote przyciski z rzędu) */}
        <SectionCTA {...sectionCtas.afterBenefits} hideOnMobile />
        {/* Opinie i realizacje wysoko: dowód, że to działa, zanim zaczną się szczegóły o magazynach */}
        <Testimonials />
        <SectionCTA {...sectionCtas.afterTestimonials} />
        <EnergyStorage />
        <Process />
        <Calculator known={zKontaktu} onSent={setZKalkulatora} />
        <About />
        <FAQ mobileLimit={7} />
        <Contact known={zKalkulatora} onSent={setZKontaktu} />
      </main>
      <Footer />
      <FloatingActions />
      <ExitIntent />
      <ConsentBanner />
      <MobileCTA />
      <DesktopCTA />
    </>
  )
}
