import { useEffect, useRef, useState, type FormEvent } from 'react'
import { CheckCircle2, Phone, X } from 'lucide-react'
import { exitIntent } from '../data/content'
import { submitLeadMagnet } from '../lib/leads'
import { SendFailure } from './ui/SendFailure'
import { track } from '../lib/analytics'
import { Honeypot, isBotSubmit } from './ui/Honeypot'
import { SlowSendNote } from './ui/FormHints'
import { checkPhone } from '../lib/phone'

const SEEN_KEY = 'kb_exit_seen'

/** Pop-up przy próbie wyjścia (desktop). Pokazuje się maks. raz na sesję. */
export function ExitIntent({ maNumer = false }: { /** Klient zostawił już numer — nie prosimy drugi raz. */ maNumer?: boolean }) {
  const [open, setOpen] = useState(false)
  const [phone, setPhone] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'failed'>('idle')
  const [error, setError] = useState('')

  useEffect(() => {
    if (maNumer) return
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return
    } catch {
      return // zablokowane cookies: nie da się zapamiętać, że okienko już było, więc go nie pokazujemy
    }
    if (window.matchMedia('(hover: none)').matches) return // pomijamy dotyk/mobile

    const onLeave = (e: MouseEvent) => {
      if (e.clientY <= 0) {
        setOpen(true)
        sessionStorage.setItem(SEEN_KEY, '1')
        document.removeEventListener('mouseout', onLeave)
      }
    }
    // Nasłuch włącza się dopiero po 2 minutach — klient ma czas zapoznać się ze stroną.
    const timer = window.setTimeout(() => document.addEventListener('mouseout', onLeave), 120000)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('mouseout', onLeave)
    }
  }, [maNumer])

  // <dialog> sam pilnuje klawiatury: Tab krąży w okienku, Esc zamyka, a potem fokus wraca tam, gdzie był.
  const okno = useRef<HTMLDialogElement>(null)
  const pole = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (!open) return
    okno.current?.showModal()
    pole.current?.focus()
  }, [open])
  const close = () => okno.current?.close()

  // „Dziękuję" odczytuje też czytnik ekranu, tak jak w pozostałych formularzach.
  const dziekujeRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (status === 'done') dziekujeRef.current?.focus()
  }, [status])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    // Bot wypełnił pole-pułapkę: udajemy sukces, nic nie wysyłamy.
    if (isBotSubmit(e.target)) return setStatus('done')
    const numer = checkPhone(phone)
    setError(numer.ok ? '' : numer.error)
    if (!numer.ok) return
    await send()
  }

  // „Dziękuję" tylko, gdy numer naprawdę dotarł; inaczej komunikat z telefonem i ponowieniem.
  const send = async () => {
    setStatus('sending')
    const res = await submitLeadMagnet({ phone }, 'exit_intent')
    if (res.ok) {
      track.leadSubmit({ source: 'exit_intent', leadTemperature: 'cieply' })
      setStatus('done')
    } else {
      track.leadError('exit_intent')
      setStatus('failed')
    }
  }

  if (!open) return null

  return (
    <dialog
      ref={okno}
      aria-labelledby="exit-tytul"
      onClose={() => setOpen(false)}
      // kliknięcie w tło trafia w sam <dialog>, w treść okienka — w element w środku
      onClick={(e) => e.target === e.currentTarget && close()}
      className="m-auto w-[calc(100%-2rem)] max-w-md animate-krok rounded-3xl bg-transparent text-white backdrop:bg-ink-950/70 backdrop:backdrop-blur-sm"
    >
      <div className="relative rounded-3xl border border-gold-400/25 bg-gradient-to-br from-ink-800 to-ink-900 p-7 shadow-2xl">
        <button
          type="button"
          onClick={close}
          aria-label="Zamknij"
          className="absolute right-2 top-2 grid h-11 w-11 place-items-center text-white/65 transition-colors hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {status !== 'done' ? (
          <>
            <h3 id="exit-tytul" className="font-display text-2xl font-bold text-white">{exitIntent.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-white/65">{exitIntent.text}</p>
            <form onSubmit={handleSubmit} className="mt-5 space-y-3" noValidate>
              <Honeypot />
              <div className="relative">
                <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/60" />
                <input
                  ref={pole}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder={exitIntent.phonePlaceholder}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value)
                    if (error && checkPhone(e.target.value).ok) setError('')
                  }}
                  className="field pl-11"
                  aria-label="Numer telefonu"
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? 'exit-phone-blad' : undefined}
                />
              </div>
              {error && (
                <p id="exit-phone-blad" role="alert" className="text-sm font-medium text-red-300">
                  {error}
                </p>
              )}
              {status === 'failed' && <SendFailure source="exit_intent" />}
              <SlowSendNote sending={status === 'sending'} />
              <button
                type="submit"
                disabled={status === 'sending'}
                className="btn-primary w-full disabled:opacity-60"
              >
                {status === 'sending' ? 'Wysyłam…' : status === 'failed' ? 'Spróbuj ponownie' : exitIntent.button}
              </button>
              <button
                type="button"
                onClick={close}
                className="w-full text-center text-sm text-white/60 transition-colors hover:text-white/70"
              >
                {exitIntent.dismiss}
              </button>
            </form>
          </>
        ) : (
          <div className="py-4 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-400/15 text-emerald-300">
              <CheckCircle2 className="h-8 w-8" />
            </span>
            <h3 id="exit-tytul" ref={dziekujeRef} tabIndex={-1} className="mt-4 font-display text-xl font-bold text-white outline-none">{exitIntent.successTitle}</h3>
            <p className="mt-2 text-sm text-white/60">{exitIntent.successText}</p>
            <button type="button" onClick={close} className="btn-outline mt-5">
              Zamknij
            </button>
          </div>
        )}
      </div>
    </dialog>
  )
}
