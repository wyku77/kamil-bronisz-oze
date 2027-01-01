import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Calculator as CalcIcon, CheckCircle2 } from 'lucide-react'
import { calculate, type CalcInput, type CalcResult } from '../../lib/calc'
import { buildLeadPayload, submitLead, type LeadContact } from '../../lib/leads'
import type { KnownContact } from '../../lib/klient'
import { formatPhone } from '../../lib/phone'
import { track } from '../../lib/analytics'
import { Reveal } from '../ui/Reveal'
import { CalculatorForm } from './CalculatorForm'
import { LeadGate } from './LeadGate'
import { Results } from './Results'
import { SendFailure } from '../ui/SendFailure'

type Stage = 'form' | 'gate' | 'results'

const defaultInput: CalcInput = {
  monthlyBill: 400,
  annualConsumption: 0,
  voivodeship: 'lubelskie', // obszar działania; wcześniej domyślnie było śląskie
  objectType: 'dom',
  heatPump: false,
  ev: false,
  ac: false,
  dynamicTariff: true, // zakładamy z góry korzystanie z taryfy dynamicznej
}

const emptyContact: LeadContact = {
  name: '',
  phone: '',
  email: '',
  postalCode: '',
  consent: false,
  marketingConsent: false,
  timeframe: '',
}

/** Dopisek w polu „źródło" na Telegramie i w e-mailu: to nie jest nowa osoba, tylko nowe dane tej samej. */
const SOURCE_REPEAT = 'kalkulator (ten sam klient, nowe dane)'
/** Ile kolejnych przeliczeń tej samej osoby wysyłamy — więcej tylko zasypywałoby skrzynkę. */
const MAX_REPEATS = 3

type CalculatorProps = {
  /** Numer zostawiony już w formularzu kontaktowym — wtedy kalkulator o nic nie pyta. */
  known?: KnownContact | null
  onSent?: (contact: KnownContact) => void
}

export function Calculator({ known = null, onSent }: CalculatorProps = {}) {
  const [input, setInput] = useState<CalcInput>(defaultInput)
  const [result, setResult] = useState<CalcResult | null>(null)
  const [stage, setStage] = useState<Stage>('form')
  // Dane klienta trzymamy tu, a nie w bramce: przetrwają „Zmień dane", a przy ponownym liczeniu nie pytamy drugi raz.
  const [contact, setContact] = useState<LeadContact>(emptyContact)
  const [unlocked, setUnlocked] = useState(false)
  const [delivery, setDelivery] = useState<'none' | 'sending' | 'ok' | 'failed'>('none')
  const delivered = useRef(false) // numer tej osoby już do mnie dotarł
  const lastSent = useRef('') // co ostatnio poszło — tego samego nie wysyłamy drugi raz
  const repeats = useRef(0)
  const panelRef = useRef<HTMLDivElement>(null)

  const scrollToPanel = () => {
    // delikatne wyśrodkowanie panelu po zmianie kroku
    requestAnimationFrame(() => {
      panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  /** Wysyła zgłoszenie z wynikiem. Wyniki klient widzi od razu, niezależnie od tego, czy i kiedy dotrze. */
  const send = async (who: LeadContact, calcInput: CalcInput, calcResult: CalcResult) => {
    const key = JSON.stringify([who, calcInput])
    if (delivered.current && key === lastSent.current) return
    const repeat = delivered.current
    // Po zmianie numeru czekamy na potwierdzenie na ekranie; samo nowe przeliczenie idzie po cichu w tle.
    const quiet = repeat && lastSent.current !== '' && JSON.parse(lastSent.current)[0].phone === who.phone
    if (repeat && quiet && ++repeats.current > MAX_REPEATS) return
    if (!quiet) setDelivery('sending')

    const payload = buildLeadPayload(who, calcInput, calcResult, repeat ? SOURCE_REPEAT : 'kalkulator')
    const res = await submitLead(payload)
    if (res.ok) {
      // Jeden klient = jedna konwersja w reklamach
      const first = !delivered.current
      lastSent.current = key
      delivered.current = true
      setDelivery('ok')
      if (first)
        track.leadSubmit({
          source: 'kalkulator',
          leadScore: payload.leadScore,
          leadTemperature: payload.leadTemperature,
          annualSavings: payload.annualSavings,
        })
      onSent?.({ name: who.name.trim(), phone: who.phone.trim(), email: who.email.trim(), timeframe: who.timeframe })
    } else if (!quiet) {
      track.leadError('kalkulator')
      setDelivery('failed')
    }
  }

  // Klient zostawił numer w formularzu kontaktowym: bramkę pomijamy.
  useEffect(() => {
    if (!known) return
    const who: LeadContact = {
      ...contact,
      name: known.name,
      phone: known.phone,
      email: known.email || contact.email,
      timeframe: known.timeframe || contact.timeframe,
      consent: true,
    }
    setContact(who)
    setUnlocked(true)
    setDelivery('ok')
    delivered.current = true
    lastSent.current = JSON.stringify([who, null])
    if (stage === 'gate' && result) {
      setStage('results')
      void send(who, input, result)
    }
  }, [known]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleCalculate = () => {
    const r = calculate(input)
    setResult(r)
    track.calculatorComplete({
      objectType: input.objectType,
      monthlyBill: input.monthlyBill,
      annualSavings: r.annualSavings,
      pvPowerKwp: r.pvPowerKwp,
      storageKwh: r.storageKwh,
    })
    if (unlocked) {
      setStage('results')
      void send(contact, input, r)
    } else {
      setStage('gate')
    }
    scrollToPanel()
  }

  const handleUnlock = () => {
    if (!result) return
    setUnlocked(true)
    setStage('results')
    scrollToPanel()
    void send(contact, input, result)
  }

  const handleFixContact = () => {
    setStage('gate')
    scrollToPanel()
  }

  const handleRecalculate = () => {
    setStage('form')
    scrollToPanel()
  }

  return (
    <section id="kalkulator" className="section relative overflow-hidden bg-ink-900">
      <div className="pointer-events-none absolute inset-0 bg-mesh opacity-50" />
      <div className="pointer-events-none absolute -right-20 top-20 h-80 w-80 rounded-full bg-gold-400/10 blur-3xl" />

      <div className="container-px relative">
        <Reveal className="max-w-2xl sm:mx-auto sm:text-center">
          <span className="eyebrow">
            <CalcIcon className="h-3.5 w-3.5" /> Kalkulator oszczędności
          </span>
          <h2 className="mt-5 h-section text-white">Sprawdź, ile zaoszczędzisz w 60 sekund</h2>
          <p className="lead mt-4 sm:mt-5">
            Moc instalacji, pojemność magazynu i roczne oszczędności zobaczysz od razu, bez podawania numeru. Czas
            zwrotu i pełną analizę pokażę po zostawieniu kontaktu.
          </p>
        </Reveal>

        <div ref={panelRef} className="mx-auto mt-8 max-w-5xl sm:mt-12">
          <div className="rounded-[2rem] border border-white/10 bg-ink-950/60 p-4 shadow-card backdrop-blur-sm sm:p-8 lg:p-10">
            <AnimatePresence mode="wait">
              {stage === 'form' && (
                <motion.div
                  key="form"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.35 }}
                  className="mx-auto max-w-2xl"
                >
                  <CalculatorForm value={input} onChange={setInput} onSubmit={handleCalculate} />
                </motion.div>
              )}

              {stage === 'gate' && result && (
                <motion.div
                  key="gate"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.35 }}
                >
                  <LeadGate
                    result={result}
                    contact={contact}
                    onContactChange={setContact}
                    onUnlock={handleUnlock}
                    onBack={handleRecalculate}
                  />
                </motion.div>
              )}

              {stage === 'results' && result && (
                <motion.div
                  key="results"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.35 }}
                >
                  {delivery === 'failed' ? (
                    <div className="mb-6">
                      <SendFailure
                        source="kalkulator"
                        message="Twoje wyniki są poniżej, ale Twój numer do mnie nie dotarł. Zadzwoń albo napisz — omówię je z Tobą."
                        onRetry={() => void send(contact, input, result)}
                      />
                    </div>
                  ) : (
                    <div
                      role="status"
                      className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl border border-emerald-400/30 bg-emerald-400/[0.07] px-4 py-3 text-sm leading-relaxed text-white/85 sm:text-base"
                    >
                      {delivery === 'sending' ? (
                        'Wysyłam Twój numer…'
                      ) : (
                        <>
                          <span className="flex min-w-0 flex-1 basis-64 items-start gap-2.5">
                            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" aria-hidden />
                            <span>
                              Mam Twój numer:{' '}
                              <strong className="whitespace-nowrap font-semibold text-white">{formatPhone(contact.phone)}</strong>.{' '}
                              {/* W formularzu kontaktowym klient sam wybrał porę, więc tu nie obiecujemy godziny */}
                              {known?.phone === contact.phone
                                ? 'Oddzwonię i omówię z Tobą te wyniki.'
                                : 'Oddzwonię w ciągu godziny i omówię z Tobą te wyniki.'}
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={handleFixContact}
                            className="min-h-11 font-semibold text-gold-300 underline decoration-gold-300/40 underline-offset-4 hover:text-gold-200"
                          >
                            Popraw numer
                          </button>
                        </>
                      )}
                    </div>
                  )}
                  <Results result={result} input={input} name={contact.name} onRecalculate={handleRecalculate} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
