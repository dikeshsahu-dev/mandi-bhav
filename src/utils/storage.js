import { MANDIS, VEGETABLES, createInitialSeedData, getTodayISO } from '../data/seedData'
import { getMidPrice } from './format'
import { MAX_PRICE_PER_QUINTAL } from './priceTrust'
import { sanitizeSourceUnit } from './units'

const QUOTES_STORAGE_KEY = 'mandi_bhav_quotes_v2'
const LEGACY_QUOTES_KEY = 'mandi_bhav_quotes_v1'
const AGENT_STORAGE_KEY = 'mandi_bhav_agent_v1'

const VEGETABLE_IDS = new Set(VEGETABLES.map((veg) => veg.id))
const MANDI_NAMES = new Set(MANDIS)

// User-added mandis/vegetables registered by the app so their quotes
// survive sanitization and saving.
let extraVegetableIds = new Set()
let extraMandiNames = new Set()

export function setAllowedCatalog({ vegetableIds = [], mandiNames = [] } = {}) {
  extraVegetableIds = new Set(vegetableIds)
  extraMandiNames = new Set(mandiNames)
}

function isAllowedVegetable(id) {
  return VEGETABLE_IDS.has(id) || extraVegetableIds.has(id)
}

function isAllowedMandi(name) {
  return MANDI_NAMES.has(name) || extraMandiNames.has(name)
}

function cleanText(value, maxLength = 80) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

function cleanPrice(value) {
  const price = Number(value)
  return Number.isFinite(price) && price > 0 && price <= MAX_PRICE_PER_QUINTAL
    ? Math.round(price)
    : null
}

export function sanitizeQuotes(value) {
  if (!Array.isArray(value)) return []
  const seen = new Set()
  const sanitized = []
  for (const entry of value) {
    if (!entry || typeof entry !== 'object') continue
    const vegetableId = cleanText(entry.vegetableId, 40)
    const mandi = cleanText(entry.mandi, 40)
    if (!isAllowedVegetable(vegetableId) || !isAllowedMandi(mandi)) continue
    const id = `${vegetableId}-${mandi}`
    if (seen.has(id)) continue
    const minPrice = cleanPrice(entry.minPrice)
    const maxPrice = cleanPrice(entry.maxPrice)
    if (!minPrice || !maxPrice || maxPrice < minPrice) continue
    const storedModal = cleanPrice(entry.modalPrice)
    const modalPrice =
      storedModal && storedModal >= minPrice && storedModal <= maxPrice
        ? storedModal
        : Math.round(getMidPrice(minPrice, maxPrice))
    const history = Array.isArray(entry.history7d)
      ? entry.history7d.map(cleanPrice).filter(Boolean)
      : []
    const history7d =
      history.length === 7
        ? history
        : Array.from({ length: 7 }, () => modalPrice)
    history7d[6] = modalPrice
    const updatedAt = Number(entry.updatedAt)
    const date = /^\d{4}-\d{2}-\d{2}$/.test(String(entry.date || ''))
      ? entry.date
      : getTodayISO()
    seen.add(id)
    sanitized.push({
      id,
      vegetableId,
      mandi,
      minPrice,
      modalPrice,
      maxPrice,
      history7d,
      date,
      updatedAt:
        Number.isFinite(updatedAt) && updatedAt > 0 && updatedAt <= Date.now() + 86400000
          ? updatedAt
          : Date.now(),
      agentName: cleanText(entry.agentName) || 'Mandi Agent',
      isVerified: entry.isVerified === true,
      verifiedIdLabel:
        cleanText(entry.verifiedIdLabel, 100) ||
        (entry.isVerified === true ? 'Verified Agent' : 'Unverified Post'),
      isDemo: entry.isDemo === true,
      sourceUnit: sanitizeSourceUnit(entry.sourceUnit),
    })
  }
  return sanitized
}

export function sanitizeAgentProfile(value) {
  if (!value || typeof value !== 'object' || value.isVerified !== true) return null
  const agentName = cleanText(value.agentName)
  const mandi = cleanText(value.mandi, 40)
  const maskedId = cleanText(value.maskedId, 100)
  if (agentName.length < 2 || !isAllowedMandi(mandi) || !maskedId) return null
  return {
    isVerified: true,
    agentName,
    mandi,
    idType: value.idType === 'license' ? 'license' : 'aadhaar',
    maskedId,
    verifiedAt: cleanText(value.verifiedAt, 30),
  }
}

function migrateLegacyUserQuote(entry) {
  const needsQuintalScale = Number(entry.maxPrice) > 0 && Number(entry.maxPrice) < 250
  const factor = needsQuintalScale ? 100 : 1
  return {
    ...entry,
    minPrice: Math.round(Number(entry.minPrice) * factor),
    maxPrice: Math.round(Number(entry.maxPrice) * factor),
    history7d: Array.isArray(entry.history7d)
      ? entry.history7d.map((val) => Math.round(Number(val) * factor))
      : undefined,
  }
}

export function loadQuotes() {
  try {
    const raw = window.localStorage.getItem(QUOTES_STORAGE_KEY)
    if (raw) {
      const parsed = sanitizeQuotes(JSON.parse(raw))
      if (parsed.length > 0) {
        const byId = new Map(parsed.map((entry) => [entry.id, entry]))
        const seed = createInitialSeedData()
        const seedIds = new Set(seed.map((entry) => entry.id))
        const merged = seed.map((entry) => byId.get(entry.id) || entry)
        const customQuotes = parsed.filter((entry) => !seedIds.has(entry.id))
        return [...customQuotes, ...merged]
      }
    }

    const legacyRaw = window.localStorage.getItem(LEGACY_QUOTES_KEY)
    if (legacyRaw) {
      const legacyParsed = sanitizeQuotes(JSON.parse(legacyRaw))
      if (legacyParsed.length > 0) {
        const userEdits = legacyParsed.filter((q) => !q.isDemo)
        if (userEdits.length > 0) {
          const baseSeed = createInitialSeedData()
          const editMap = new Map(
            userEdits.map((q) => [q.id, migrateLegacyUserQuote(q)]),
          )
          const merged = baseSeed.map((item) => editMap.get(item.id) || item)
          saveQuotes(merged)
          return merged
        }
      }
    }
  } catch {
    // Fallback to clean demo seed if localStorage is corrupted or blocked
  }
  const seeded = createInitialSeedData()
  saveQuotes(seeded)
  return seeded
}

export function saveQuotes(quotes) {
  try {
    window.localStorage.setItem(QUOTES_STORAGE_KEY, JSON.stringify(sanitizeQuotes(quotes)))
  } catch {
    // Ignore storage quota issues gracefully so UI stays responsive
  }
}

export function upsertQuote(quotes, submission) {
  const {
    vegetableId,
    mandi,
    minPrice,
    modalPrice,
    maxPrice,
    date,
    agentName,
    isVerified,
    verifiedIdLabel,
    sourceUnit,
  } = submission

  const minVal = Math.round(Number(minPrice))
  const maxVal = Math.round(Number(maxPrice))
  const enteredModal = Math.round(Number(modalPrice))
  const midVal =
    Number.isFinite(enteredModal) && enteredModal >= minVal && enteredModal <= maxVal
      ? enteredModal
      : Math.round(getMidPrice(minVal, maxVal))
  const entryId = `${vegetableId}-${mandi}`
  const existing = quotes.find((q) => q.id === entryId)

  const baseHistory =
    existing && Array.isArray(existing.history7d) && existing.history7d.length === 7
      ? [...existing.history7d]
      : [midVal, midVal, midVal, midVal, midVal, midVal, midVal]

  baseHistory[6] = midVal

  const updatedEntry = {
    id: entryId,
    vegetableId,
    mandi,
    minPrice: minVal,
    modalPrice: midVal,
    maxPrice: maxVal,
    history7d: baseHistory,
    date: date || getTodayISO(),
    updatedAt: Date.now(),
    agentName: cleanText(agentName) || 'Mandi Agent',
    isVerified: Boolean(isVerified),
    verifiedIdLabel: isVerified ? verifiedIdLabel : 'Unverified Post',
    isDemo: false,
    sourceUnit: sanitizeSourceUnit(sourceUnit),
  }

  const nextQuotes = existing
    ? quotes.map((q) => (q.id === entryId ? updatedEntry : q))
    : [updatedEntry, ...quotes]

  saveQuotes(nextQuotes)
  return { nextQuotes, updatedEntry }
}

export function resetQuotesToDemo() {
  const seeded = createInitialSeedData()
  saveQuotes(seeded)
  return seeded
}

export function loadAgentProfile() {
  try {
    const raw = window.localStorage.getItem(AGENT_STORAGE_KEY)
    if (!raw) return null
    return sanitizeAgentProfile(JSON.parse(raw))
  } catch {
    // Ignore parse errors
  }
  return null
}

export function saveAgentProfile(profile) {
  try {
    const cleanProfile = sanitizeAgentProfile(profile)
    if (cleanProfile) window.localStorage.setItem(AGENT_STORAGE_KEY, JSON.stringify(cleanProfile))
  } catch {
    // Ignore storage errors
  }
}

export function clearAgentProfile() {
  try {
    window.localStorage.removeItem(AGENT_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
}
