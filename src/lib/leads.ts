/**
 * Warstwa wysyłki leadów — przygotowana pod łatwą integrację z n8n / Make,
 * a dalej z Airtable, Google Sheets, CRM, SMS/e-mail.
 *
 * Działanie:
 *  1. Jeśli ustawiono VITE_LEAD_WEBHOOK_URL (np. webhook n8n/Make) — wysyła tam
 *     payload metodą POST (application/json). To jest docelowy tryb produkcyjny.
 *  2. Jeśli zmiennej brak — zapisuje lead w localStorage i loguje w konsoli
 *     (tryb deweloperski, nic nie ginie).
 *
 * Struktura `LeadPayload` jest „płaska", więc bez przeróbek mapuje się 1:1 na
 * kolumny w Airtable / Google Sheets (patrz README → Integracje).
 */

import type { CalcInput, CalcResult } from './calc'

export type LeadContact = {
  name: string
  phone: string
  email: string
  postalCode: string
  consent: boolean
  /** Dobrowolna, osobna zgoda na informacje marketingowe (dotacje, nowości). */
  marketingConsent: boolean
  /** Kiedy klient planuje inwestycję — sygnał „temperatury" leada. */
  timeframe: string
}

export type LeadPayload = {
  // Dane kontaktowe (lead magnet)
  name: string
  phone: string
  email: string
  postalCode: string
  consent: boolean
  marketingConsent: boolean
  timeframe: string

  // Parametry z kalkulatora
  objectType: string
  voivodeship: string
  monthlyBill: number
  annualConsumption: number
  heatPump: boolean
  ev: boolean
  ac: boolean
  dynamicTariff: boolean

  // Wyniki kalkulatora
  pvPowerKwp: number
  storageKwh: number
  selfConsumptionPct: number
  annualSavings: number
  billSavings: number
  tariffGain: number
  savings10y: number
  savings20y: number
  paybackYears: number
  investmentNet: number
  subsidy: number
  co2PerYear: number

  // Metadane (atrybucja kampanii + źródło)
  source: string
  submittedAt: string
  pageUrl: string
  referrer: string
  utmSource: string
  utmMedium: string
  utmCampaign: string
  utmTerm: string
  utmContent: string

  // Punktacja leada (wstępny lead scoring po stronie klienta)
  leadScore: number
  leadTemperature: 'goracy' | 'cieply' | 'zimny'
}

const WEBHOOK_URL = import.meta.env.VITE_LEAD_WEBHOOK_URL as string | undefined
/** Klucz Web3Forms — leady lecą prosto na e-mail (start, gdy leadów jest mało). */
const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined
const WEB3FORMS_URL = 'https://api.web3forms.com/submit'
const STORAGE_KEY = 'kb_leads'

export function getUTM() {
  if (typeof window === 'undefined') return {}
  const p = new URLSearchParams(window.location.search)
  return {
    utmSource: p.get('utm_source') ?? '',
    utmMedium: p.get('utm_medium') ?? '',
    utmCampaign: p.get('utm_campaign') ?? '',
    utmTerm: p.get('utm_term') ?? '',
    utmContent: p.get('utm_content') ?? '',
  }
}

/**
 * Wstępny lead scoring (0–100) + temperatura.
 * Wyższy rachunek, własny dom/firma i gotowość (taryfa dynamiczna, pełne dane)
 * podnoszą priorytet. Docelowy scoring i tak liczony jest w CRM/n8n — to jest
 * szybka kwalifikacja po stronie strony.
 */
function scoreLead(contact: LeadContact, input: CalcInput, result: CalcResult): {
  score: number
  temperature: LeadPayload['leadTemperature']
} {
  let score = 0
  if (input.monthlyBill >= 600 || input.annualConsumption >= 6000) score += 35
  else if (input.monthlyBill >= 300 || input.annualConsumption >= 3000) score += 22
  else score += 10

  if (result.annualSavings >= 5000) score += 25
  else if (result.annualSavings >= 2500) score += 15
  else score += 6

  if (input.objectType === 'firma') score += 12
  if (input.dynamicTariff) score += 8
  if (input.heatPump || input.ev) score += 8
  if (contact.phone.trim()) score += 12

  // Gotowość zakupowa (kiedy planuje) — kluczowy sygnał „ciepłego" leada.
  if (contact.timeframe === 'asap') score += 15
  else if (contact.timeframe === '1-3m') score += 8

  score = Math.min(score, 100)
  const temperature = score >= 70 ? 'goracy' : score >= 45 ? 'cieply' : 'zimny'
  return { score, temperature }
}

export function buildLeadPayload(
  contact: LeadContact,
  input: CalcInput,
  result: CalcResult,
  source = 'kalkulator',
): LeadPayload {
  const { score, temperature } = scoreLead(contact, input, result)
  return {
    name: contact.name.trim(),
    phone: contact.phone.trim(),
    email: contact.email.trim(),
    postalCode: contact.postalCode.trim(),
    consent: contact.consent,
    marketingConsent: contact.marketingConsent,
    timeframe: contact.timeframe,

    objectType: input.objectType,
    voivodeship: input.voivodeship,
    monthlyBill: input.monthlyBill,
    annualConsumption: input.annualConsumption,
    heatPump: input.heatPump,
    ev: input.ev,
    ac: input.ac,
    dynamicTariff: input.dynamicTariff,

    pvPowerKwp: result.pvPowerKwp,
    storageKwh: result.storageKwh,
    selfConsumptionPct: Math.round(result.selfConsumption * 100),
    annualSavings: result.annualSavings,
    billSavings: result.billSavings,
    tariffGain: result.tariffGain,
    savings10y: result.savings10y,
    savings20y: result.savings20y,
    paybackYears: result.paybackYears,
    investmentNet: result.investmentNet,
    subsidy: result.subsidy,
    co2PerYear: result.co2PerYear,

    source,
    submittedAt: new Date().toISOString(),
    pageUrl: typeof window !== 'undefined' ? window.location.href : '',
    referrer: typeof document !== 'undefined' ? document.referrer : '',
    ...{
      utmSource: '',
      utmMedium: '',
      utmCampaign: '',
      utmTerm: '',
      utmContent: '',
    },
    ...getUTM(),

    leadScore: score,
    leadTemperature: temperature,
  }
}

export type SubmitResult = { ok: boolean; mode: 'webhook' | 'email' | 'local' }

/** Czy jest skonfigurowany choć jeden kanał wysyłki (na produkcji: tak). */
const CHANNELS_CONFIGURED = Boolean(WEBHOOK_URL || WEB3FORMS_KEY)

/**
 * Wysyła leada DWOMA kanałami równolegle (redundancja — nie tracimy leada):
 *  • webhook (Make/n8n → Telegram, SMS, CRM…) — gdy ustawiono VITE_LEAD_WEBHOOK_URL
 *  • e-mail przez Web3Forms — drugi, niezależny kanał / backup
 * Gdy oba zawiodą, ponawia raz po 1,5 s — chwilowy brak zasięgu na telefonie to częsta przyczyna.
 */
async function deliver(
  webhookBody: object,
  emailBody: object,
): Promise<{ okWebhook: boolean; okEmail: boolean }> {
  const attempt = async () => {
    let okWebhook = false
    let okEmail = false
    await Promise.allSettled([
      (async () => {
        if (!WEBHOOK_URL) return
        try {
          const res = await fetch(WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(webhookBody),
          })
          okWebhook = res.ok
        } catch (err) {
          console.error('[leads] Błąd wysyłki na webhook:', err)
        }
      })(),
      (async () => {
        if (!WEB3FORMS_KEY) return
        try {
          const res = await fetch(WEB3FORMS_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ access_key: WEB3FORMS_KEY, botcheck: '', ...emailBody }),
          })
          okEmail = res.ok
        } catch (err) {
          console.error('[leads] Błąd wysyłki e-mail (Web3Forms):', err)
        }
      })(),
    ])
    return { okWebhook, okEmail }
  }

  const first = await attempt()
  if (first.okWebhook || first.okEmail || !CHANNELS_CONFIGURED) return first
  await new Promise((r) => setTimeout(r, 1500))
  return attempt()
}

/**
 * Zapis awaryjny w przeglądarce klienta i wynik dla formularza.
 * Sukces tylko wtedy, gdy nie ma żadnego kanału (tryb deweloperski). Na produkcji zapis lokalny
 * NIE jest sukcesem — lead leży wtedy w przeglądarce klienta, a nie u Kamila, więc formularz
 * musi pokazać błąd i drogę kontaktu zamiast „Dziękuję".
 */
function saveLocally(entry: object): SubmitResult {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const list = raw ? JSON.parse(raw) : []
    list.push(entry)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch (err) {
    console.error('[leads] Nie udało się zapisać leada lokalnie:', err)
    return { ok: false, mode: 'local' }
  }
  if (!CHANNELS_CONFIGURED) {
    console.info(
      '%c[leads] Lead zapisany lokalnie (brak VITE_LEAD_WEBHOOK_URL i VITE_WEB3FORMS_KEY).',
      'color:#d4a017;font-weight:bold',
      entry,
    )
  }
  return { ok: !CHANNELS_CONFIGURED, mode: 'local' }
}

export async function submitLead(payload: LeadPayload): Promise<SubmitResult> {
  const { okWebhook, okEmail } = await deliver(payload, {
    subject: `🔥 Nowy lead OZE (${payload.leadTemperature}) — ${payload.name || 'bez nazwy'}`,
    from_name: 'Strona OZE — kalkulator',
    replyto: payload.email,
    ...payload,
  })
  if (okWebhook || okEmail) return { ok: true, mode: okWebhook ? 'webhook' : 'email' }
  return saveLocally(payload)
}

/** Czytelne nazwy źródeł lekkich leadów (temat e-maila i pole „typ"). */
const SOURCE_LABELS: Record<string, string> = {
  powiadomienie_nabor: 'Powiadom o starcie naboru',
  exit_intent: 'Okienko przy wyjściu ze strony',
}

/**
 * Lekki lead (sam telefon i/lub e-mail) — okienko przy wyjściu, powiadomienie o naborze.
 * Wysyłka tą samą ścieżką co główne leady: webhook + e-mail → (awaryjnie) localStorage.
 */
export async function submitLeadMagnet(
  contact: { phone?: string; email?: string },
  source: string,
): Promise<SubmitResult> {
  const phone = (contact.phone ?? '').trim()
  const email = (contact.email ?? '').trim()
  const typ = SOURCE_LABELS[source] ?? source
  const base = {
    // Te formularze nie pytają o imię — w jego miejscu nazwa zgłoszenia, żeby na Telegramie
    // (szablon wiadomości w Make pokazuje imię) od razu było widać, skąd jest lead.
    name: typ,
    phone,
    email,
    consent: true,
    source,
    typ,
    submittedAt: new Date().toISOString(),
    pageUrl: typeof window !== 'undefined' ? window.location.href : '',
    referrer: typeof document !== 'undefined' ? document.referrer : '',
    ...getUTM(),
  }

  const { okWebhook, okEmail } = await deliver(base, {
    // Temat do wyszukania w skrzynce, np. 20.10: „Powiadom o starcie naboru"
    subject: `📞 ${typ} — ${phone || email}`,
    from_name: 'Strona OZE — lead magnet',
    ...(email ? { replyto: email } : {}),
    ...base,
  })
  if (okWebhook || okEmail) return { ok: true, mode: okWebhook ? 'webhook' : 'email' }
  return saveLocally(base)
}

/** Odpowiedzi z quizu Czystego Powietrza (wartości jak w dawnej podstronie HTML). */
export type CpAnswers = {
  owner: string | null
  /** Od ilu lat właściciel: 3plus / 1do3 / ponizej1 / spadek / nie. Ustawia też `owner`. */
  years: string | null
  heat: string | null
  /** Klasa pieca na węgiel lub drewno: ponizej5 / klasa5 / niewiem. */
  boiler: string | null
  insul: string | null
  /** Przedział dochodu: do1300 / do2250 / do135tys / ponad135tys / niewiem. Nie wysyłaj go do analityki. */
  income: string | null
  newsrc: string | null
  when: string | null
}

/**
 * Lead z podstrony Czyste Powietrze (quiz #kwalifikacja albo formularz #kontakt).
 * Dotychczasowe pola webhooka mają te same nazwy co w dawnej podstronie HTML — na nich opiera się
 * mapowanie w Make (wiadomość na Telegramie). Nie zmieniaj ich bez poprawienia scenariusza w Make.
 * Pola lata_wlasnosci, klasa_pieca i dochod_na_osobe doszły w 2027 r.: w e-mailu są od razu,
 * a na Telegramie pojawią się dopiero po dodaniu ich do wiadomości w Make.
 */
export async function submitCzystePowietrze(lead: {
  name: string
  phone: string
  voivodeship: string
  city: string
  answers: CpAnswers
  /** 'czyste-powietrze' (quiz) albo 'czyste-powietrze-kontakt' (formularz na dole strony). */
  source: string
}): Promise<SubmitResult> {
  const { name, phone, voivodeship, city, answers: a, source } = lead
  const pageUrl = typeof window !== 'undefined' ? window.location.href : ''
  const submittedAt = new Date().toISOString()
  const webhook = {
    typ: 'czyste-powietrze',
    name,
    phone,
    voivodeship,
    city,
    obecne_zrodlo_ciepla: a.heat ?? '',
    interesujace_zrodlo: a.newsrc ?? '',
    termin_wymiany: a.when ?? '',
    lata_wlasnosci: a.years ?? '',
    klasa_pieca: a.boiler ?? '',
    dochod_na_osobe: a.income ?? '',
    leadTemperature: a.when === 'asap' ? 'goracy' : 'cieply',
    source,
    pageUrl,
    submittedAt,
  }
  const gdzie = [city, voivodeship].filter(Boolean).join(', ')
  const email = {
    subject: `📞 Lead Czyste Powietrze${source === 'czyste-powietrze' ? '' : ' (formularz)'}: ${name} — ${phone}${gdzie ? ` (${gdzie})` : ''}`,
    from_name: 'Strona OZE — Czyste Powietrze',
    name,
    phone,
    voivodeship,
    city,
    consent: 'tak',
    wlasciciel: a.owner ?? '',
    lata_wlasnosci: a.years ?? '',
    obecne_zrodlo_ciepla: a.heat ?? '',
    klasa_pieca: a.boiler ?? '',
    dom_ocieplony: a.insul ?? '',
    dochod_na_osobe: a.income ?? '',
    interesujace_zrodlo: a.newsrc ?? '',
    termin_wymiany: a.when ?? '',
    source,
    pageUrl,
    submittedAt,
    referrer: typeof document !== 'undefined' ? document.referrer : '',
    ...getUTM(),
  }
  const { okWebhook, okEmail } = await deliver(webhook, email)
  if (okWebhook || okEmail) return { ok: true, mode: okWebhook ? 'webhook' : 'email' }
  return saveLocally(email)
}

/** Eksport zebranych lokalnie leadów (np. do ręcznego wgrania do Airtable). */
export function exportLocalLeads(): LeadPayload[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}
