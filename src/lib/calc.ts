/**
 * Silnik kalkulatora oszczędności OZE.
 * ──────────────────────────────────────────────────────────────────────────
 * Wszystkie założenia są zebrane w stałych poniżej i oparte na realiach rynku
 * polskiego w 2026/2027 r. (net-billing, RCEm ~0,13 zł/kWh, taryfy dynamiczne
 * dostępne (15-min interwały rozliczeń od 2026), dotacja na magazyn energii do 16 000 zł).
 *
 * Wyniki są ORIENTACYJNE — dokładne wyliczenie powstaje na bezpłatnej analizie.
 * Aby dostroić model, zmieniaj wyłącznie wartości w sekcji STAŁE.
 */

// ─────────────────────────────────────────────────────────────
// STAŁE (parametry modelu — łatwe do aktualizacji)
// ─────────────────────────────────────────────────────────────

export type ObjectType = 'dom' | 'firma' | 'rolne'

/** Cena energii brutto (zł/kWh, „all-in" 2026) wg typu obiektu. */
const PRICE: Record<ObjectType, number> = {
  dom: 1.1,
  firma: 0.95,
  rolne: 1.0,
}

/** Uzysk z 1 kWp instalacji PV (kWh/rok) wg województwa. */
export const VOIVODESHIPS: { value: string; label: string; yield: number }[] = [
  { value: 'dolnoslaskie', label: 'dolnośląskie', yield: 1000 },
  { value: 'kujawsko-pomorskie', label: 'kujawsko-pomorskie', yield: 1000 },
  { value: 'lubelskie', label: 'lubelskie', yield: 1030 },
  { value: 'lubuskie', label: 'lubuskie', yield: 1010 },
  { value: 'lodzkie', label: 'łódzkie', yield: 1000 },
  { value: 'malopolskie', label: 'małopolskie', yield: 1020 },
  { value: 'mazowieckie', label: 'mazowieckie', yield: 1010 },
  { value: 'opolskie', label: 'opolskie', yield: 1020 },
  { value: 'podkarpackie', label: 'podkarpackie', yield: 1040 },
  { value: 'podlaskie', label: 'podlaskie', yield: 1010 },
  { value: 'pomorskie', label: 'pomorskie', yield: 990 },
  { value: 'slaskie', label: 'śląskie', yield: 1010 },
  { value: 'swietokrzyskie', label: 'świętokrzyskie', yield: 1020 },
  { value: 'warminsko-mazurskie', label: 'warmińsko-mazurskie', yield: 990 },
  { value: 'wielkopolskie', label: 'wielkopolskie', yield: 1010 },
  { value: 'zachodniopomorskie', label: 'zachodniopomorskie', yield: 990 },
]

const DEFAULT_YIELD = 1010

/** Dodatkowe roczne zużycie energii (kWh/rok) z tytułu dodatkowych urządzeń. */
const LOAD_HEAT_PUMP = 4000
const LOAD_EV = 2500
const LOAD_AC = 700

/** Net-billing: cena odkupu nadwyżek (RCEm 2026) z uwzględnieniem rozliczenia. */
const EXPORT_PRICE = 0.13
const EXPORT_SETTLEMENT = 0.8 // część nadwyżki realnie rozliczana

/** Autokonsumpcja (udział produkcji zużytej na miejscu). */
const SELF_BASE_WITH_STORAGE = 0.78
const SELF_BONUS_DYNAMIC = 0.08
const SELF_BONUS_EV = 0.03
const SELF_BONUS_HEAT_PUMP = 0.03
const SELF_MAX = 0.92

/**
 * Jaką część zużycia da się realnie pokryć z paneli i magazynu w ciągu roku. Zimą (XI–II) panele dają
 * ok. 10–13% rocznej produkcji, więc nawet duży magazyn nie pokryje całego zużycia. Przy pompie ciepła
 * limit jest niższy, bo zużycie rośnie właśnie zimą.
 */
const MAX_SELF_SUFFICIENCY = 0.7
const MAX_SELF_SUFFICIENCY_HEAT_PUMP = 0.6

/** Stały zysk z inteligentnego zarządzania energią (AI/HEMS) — optymalizacja zużycia. */
const SMART_MANAGEMENT_UPLIFT = 0.05
/** Maksymalna obniżka samego rachunku — zostają opłaty stałe (dystrybucja, abonament). */
const MAX_BILL_REDUCTION = 0.95

/**
 * Taryfy dynamiczne: dodatkowy zysk z arbitrażu (ładuj tanio / korzystaj drogo).
 * Zakładamy korzystanie z taryfy dynamicznej i obecny, bardzo duży spread cenowy
 * na rynku (RDN 2026) — stąd niemal codzienny arbitraż i szeroki spread.
 */
const ARBITRAGE_CYCLES = 300 // efektywne cykle/rok (niemal codzienny arbitraż)
const ARBITRAGE_SPREAD = 0.5 // zł/kWh różnicy cen (duży spread cenowy 2026)

/** Inteligentne ładowanie EV / hybrydy plug-in w najtańszych godzinach taryfy dynamicznej. */
const EV_SMART_CHARGE_SHARE = 0.8 // udział ładowania przesuniętego w tanie godziny

/** Koszty inwestycji (brutto z montażem, ceny rynkowe 2026). */
const PV_COST_PER_KWP = 3000
const STORAGE_COST_PER_KWH = 2200
const SYSTEM_BASE_COST = 3000 // HEMS, osprzęt, integracja

/**
 * Dofinansowanie — program „Przydomowe Magazyny Energii" (nabór 20.10.2026 – 1.10.2027
 * lub do wyczerpania środków). Zasady NFOŚiGW: do 30% kosztów kwalifikowanych, maks. 800 zł za kWh
 * pojemności i maks. 16 000 zł (net-billing); pojemność min. 10 kWh i min. 2 × moc PV w kWp.
 * Wnioskodawcą jest osoba fizyczna — program nie obejmuje firm.
 * Program NIE przewiduje dofinansowania do paneli fotowoltaicznych (PV).
 */
export const SUBSIDY_PROGRAM = 'Przydomowe Magazyny Energii'
const STORAGE_SUBSIDY_RATE = 0.3
const STORAGE_SUBSIDY_PER_KWH = 800
const STORAGE_SUBSIDY_CAP = 16000
const STORAGE_SUBSIDY_MIN_KWH = 10
const STORAGE_SUBSIDY_PV_RATIO = 2

/** Wzrost cen energii rok do roku (do projekcji 10/20 lat). */
const ENERGY_INFLATION = 0.05

/** Emisyjność sieci (kg CO₂ na kWh, PL 2026). */
const GRID_CO2 = 0.65
const PANEL_DEGRADATION_20Y = 0.9 // uśredniony współczynnik produkcji w 20 lat

/** Dostępne (modułowe) pojemności magazynu energii (kWh). */
const STORAGE_MODULES = [5, 8, 10, 12, 16, 20, 24, 30, 40, 48]

/** Widełki mocy PV wg typu obiektu (kWp). */
const PV_RANGE: Record<ObjectType, { min: number; max: number }> = {
  dom: { min: 3, max: 20 },
  firma: { min: 5, max: 100 },
  rolne: { min: 5, max: 50 },
}

// ─────────────────────────────────────────────────────────────
// TYPY
// ─────────────────────────────────────────────────────────────

export type CalcInput = {
  monthlyBill: number // zł/mc
  annualConsumption: number // kWh/rok (0 = wylicz z rachunku)
  voivodeship: string
  objectType: ObjectType
  heatPump: boolean
  ev: boolean
  ac: boolean
  dynamicTariff: boolean
}

export type CalcResult = {
  /** Przyjęte całkowite roczne zużycie (z dodatkowymi urządzeniami). */
  totalConsumption: number
  /** Rekomendowana moc instalacji PV (kWp). */
  pvPowerKwp: number
  /** Sugerowana pojemność magazynu energii (kWh). */
  storageKwh: number
  /** Przewidywana autokonsumpcja (0–1). */
  selfConsumption: number
  /** Roczna produkcja PV (kWh). */
  pvProduction: number
  /** Obecny roczny rachunek za całą energię (zł) — z planowanymi urządzeniami. */
  annualBill: number
  /** O ile spadnie sam rachunek (zł/rok): energia z paneli zużyta na miejscu + rozliczenie nadwyżek.
   *  Nigdy nie więcej niż MAX_BILL_REDUCTION rachunku. */
  billSavings: number
  /** Dodatkowy zarobek na taryfie dynamicznej (zł/rok): magazyn ładowany tanio, energia zużywana drogo. */
  tariffGain: number
  /** Łączna roczna korzyść (zł) = billSavings + tariffGain. Z niej liczony jest zwrot i projekcje. */
  annualSavings: number
  /** O ile procent spadnie sam rachunek (0–MAX_BILL_REDUCTION). */
  billReduction: number
  /** Skumulowana korzyść w 10 i 20 lat (zł). */
  savings10y: number
  savings20y: number
  /** Orientacyjny czas zwrotu inwestycji (lata). */
  paybackYears: number
  /** Szacunkowy nakład brutto i po dotacji (zł). */
  investmentGross: number
  investmentNet: number
  subsidy: number
  /** Redukcja emisji CO₂ (kg/rok oraz w 20 lat). */
  co2PerYear: number
  co2Over20y: number
  /** Czy uwzględniono samochód elektryczny / hybrydę plug-in (do komunikatów na wynikach). */
  ev: boolean
}

// ─────────────────────────────────────────────────────────────
// POMOCNICZE
// ─────────────────────────────────────────────────────────────

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max)

function snapStorage(raw: number): number {
  if (raw <= STORAGE_MODULES[0]) return STORAGE_MODULES[0]
  const last = STORAGE_MODULES[STORAGE_MODULES.length - 1]
  if (raw >= last) return last
  // najbliższy moduł >= raw
  return STORAGE_MODULES.find((m) => m >= raw) ?? last
}

function getYield(voivodeship: string): number {
  return VOIVODESHIPS.find((v) => v.value === voivodeship)?.yield ?? DEFAULT_YIELD
}

/** Suma szeregu geometrycznego oszczędności z indeksacją cen energii. */
function cumulativeSavings(annual: number, years: number): number {
  const r = 1 + ENERGY_INFLATION
  return annual * ((Math.pow(r, years) - 1) / ENERGY_INFLATION)
}

// ─────────────────────────────────────────────────────────────
// GŁÓWNA FUNKCJA
// ─────────────────────────────────────────────────────────────

export function calculate(input: CalcInput): CalcResult {
  const price = PRICE[input.objectType]
  const yieldPerKwp = getYield(input.voivodeship)

  // 1. Bazowe zużycie roczne
  const baseConsumption =
    input.annualConsumption > 0 ? input.annualConsumption : (input.monthlyBill * 12) / price

  // 2. Dodatkowe odbiory (planowane lub istniejące)
  const loads =
    (input.heatPump ? LOAD_HEAT_PUMP : 0) + (input.ev ? LOAD_EV : 0) + (input.ac ? LOAD_AC : 0)

  const totalConsumption = baseConsumption + loads
  const referenceAnnualCost = totalConsumption * price // koszt całości energii z sieci

  // 3. Dobór mocy PV (pokrycie zużycia z niewielkim zapasem)
  const range = PV_RANGE[input.objectType]
  const pvRaw = (totalConsumption / yieldPerKwp) * 1.05
  let pvPowerKwp = clamp(Math.round(pvRaw * 2) / 2, range.min, range.max) // krok 0,5 kWp

  // 4. Dobór magazynu (pokrycie zużycia wieczorno-nocnego)
  const dailyConsumption = totalConsumption / 365
  // Dla domu pojemność musi też spełnić warunki dotacji (min. 10 kWh i min. 2 × moc PV).
  const storageRaw = Math.max(
    dailyConsumption * 0.6,
    input.objectType === 'dom' ? Math.max(STORAGE_SUBSIDY_MIN_KWH, pvPowerKwp * STORAGE_SUBSIDY_PV_RATIO) : 0,
  )
  const storageKwh = snapStorage(storageRaw)
  // Gdy do warunku dotacji (pojemność ≥ 2 × moc PV) brakuje najwyżej 1 kWp, lekko zmniejszamy moc PV.
  const pvGrantMax = storageKwh / STORAGE_SUBSIDY_PV_RATIO
  if (input.objectType !== 'firma' && pvPowerKwp > pvGrantMax && pvPowerKwp - pvGrantMax <= 1) pvPowerKwp = pvGrantMax
  const pvProduction = pvPowerKwp * yieldPerKwp

  // 5. Autokonsumpcja
  let selfConsumption = SELF_BASE_WITH_STORAGE
  if (input.dynamicTariff) selfConsumption += SELF_BONUS_DYNAMIC
  if (input.ev) selfConsumption += SELF_BONUS_EV
  if (input.heatPump) selfConsumption += SELF_BONUS_HEAT_PUMP
  selfConsumption = clamp(selfConsumption, 0, SELF_MAX)

  // 6. Oszczędności roczne
  const maxCoverage = input.heatPump ? MAX_SELF_SUFFICIENCY_HEAT_PUMP : MAX_SELF_SUFFICIENCY
  const selfUsed = Math.min(pvProduction * selfConsumption, totalConsumption * maxCoverage)
  selfConsumption = selfUsed / pvProduction // na wynikach pokazujemy wartość po uwzględnieniu zimy
  const avoidedPurchase = selfUsed * price
  const exportKwh = Math.max(pvProduction - selfUsed, 0)
  const exportRevenue = exportKwh * EXPORT_PRICE * EXPORT_SETTLEMENT
  // Na taryfie dynamicznej zyskuje tylko energia, którą nadal kupujesz z sieci — nie więcej.
  const gridPurchase = Math.max(totalConsumption - selfUsed, 0)
  const evShift = input.ev && input.dynamicTariff ? LOAD_EV * EV_SMART_CHARGE_SHARE : 0
  const batteryShift = input.dynamicTariff ? storageKwh * ARBITRAGE_CYCLES : 0
  const shiftedKwh = Math.min(batteryShift + evShift, gridPurchase)

  // Inteligentne zarządzanie (AI/HEMS) dokłada stały zysk z optymalizacji zużycia.
  const smart = 1 + SMART_MANAGEMENT_UPLIFT
  const round10 = (n: number) => Math.round(n / 10) * 10
  // Dwie osobne pozycje. Wcześniej była jedna suma nazwana „oszczędnościami", która przy typowych
  // rachunkach wynosiła 120–140% CAŁEGO rachunku (przez dodany arbitraż) — klient widział
  // „oszczędzisz więcej, niż płacisz" i tracił zaufanie do wyniku.
  const billSavings = round10(
    Math.min((avoidedPurchase + exportRevenue) * smart, referenceAnnualCost * MAX_BILL_REDUCTION),
  )
  // Łącznie nigdy więcej niż MAX_BILL_REDUCTION rachunku — zostają opłaty stałe.
  const tariffGain = round10(
    Math.min(shiftedKwh * ARBITRAGE_SPREAD * smart, referenceAnnualCost * MAX_BILL_REDUCTION - billSavings),
  )
  const annualSavings = billSavings + tariffGain
  const billReduction = clamp(billSavings / referenceAnnualCost, 0, MAX_BILL_REDUCTION)

  // 7. Projekcja 10 / 20 lat (z indeksacją cen energii)
  const savings10y = Math.round(cumulativeSavings(annualSavings, 10) / 100) * 100
  const savings20y = Math.round(cumulativeSavings(annualSavings, 20) / 100) * 100

  // 8. Inwestycja, dofinansowanie („Przydomowe Magazyny Energii"), zwrot
  const pvCost = pvPowerKwp * PV_COST_PER_KWP
  const storageCost = storageKwh * STORAGE_COST_PER_KWH
  const investmentGross = Math.round((pvCost + storageCost + SYSTEM_BASE_COST) / 100) * 100

  // Dotacja wyłącznie na magazyn energii (bez dofinansowania do PV), tylko dla osób fizycznych
  const subsidyEligible =
    input.objectType !== 'firma' &&
    storageKwh >= STORAGE_SUBSIDY_MIN_KWH &&
    storageKwh >= pvPowerKwp * STORAGE_SUBSIDY_PV_RATIO
  const subsidy = subsidyEligible
    ? Math.round(
        Math.min(storageCost * STORAGE_SUBSIDY_RATE, storageKwh * STORAGE_SUBSIDY_PER_KWH, STORAGE_SUBSIDY_CAP) / 100,
      ) * 100
    : 0

  // Zwrot liczony PO odjęciu dofinansowania
  const investmentNet = investmentGross - subsidy
  const paybackYears = clamp(investmentNet / annualSavings, 2, 15)

  // 9. Redukcja emisji CO₂
  const co2PerYear = Math.round(pvProduction * GRID_CO2)
  const co2Over20y = Math.round(co2PerYear * 20 * PANEL_DEGRADATION_20Y)

  return {
    totalConsumption: Math.round(totalConsumption),
    pvPowerKwp,
    storageKwh,
    selfConsumption,
    pvProduction: Math.round(pvProduction),
    annualBill: round10(referenceAnnualCost),
    billSavings,
    tariffGain,
    annualSavings,
    billReduction,
    savings10y,
    savings20y,
    paybackYears: Math.round(paybackYears * 10) / 10,
    investmentGross,
    investmentNet,
    subsidy,
    co2PerYear,
    co2Over20y,
    ev: input.ev,
  }
}
