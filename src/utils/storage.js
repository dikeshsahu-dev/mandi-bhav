import { createInitialSeedData, getTodayISO } from '../data/seedData'
import { getMidPrice } from './format'

const QUOTES_STORAGE_KEY = 'mandi_bhav_quotes_v2'
const LEGACY_QUOTES_KEY = 'mandi_bhav_quotes_v1'
const AGENT_STORAGE_KEY = 'mandi_bhav_agent_v1'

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
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
      }
    }

    const legacyRaw = window.localStorage.getItem(LEGACY_QUOTES_KEY)
    if (legacyRaw) {
      const legacyParsed = JSON.parse(legacyRaw)
      if (Array.isArray(legacyParsed) && legacyParsed.length > 0) {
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
    window.localStorage.setItem(QUOTES_STORAGE_KEY, JSON.stringify(quotes))
  } catch {
    // Ignore storage quota issues gracefully so UI stays responsive
  }
}

export function upsertQuote(quotes, submission) {
  const {
    vegetableId,
    mandi,
    minPrice,
    maxPrice,
    date,
    agentName,
    isVerified,
    verifiedIdLabel,
  } = submission

  const minVal = Math.round(Number(minPrice))
  const maxVal = Math.round(Number(maxPrice))
  const midVal = Math.round(getMidPrice(minVal, maxVal))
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
    maxPrice: maxVal,
    history7d: baseHistory,
    date: date || getTodayISO(),
    updatedAt: Date.now(),
    agentName: agentName.trim(),
    isVerified: Boolean(isVerified),
    verifiedIdLabel: isVerified ? verifiedIdLabel : 'Unverified Post',
    isDemo: false,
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
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object' && parsed.isVerified) {
      return parsed
    }
  } catch {
    // Ignore parse errors
  }
  return null
}

export function saveAgentProfile(profile) {
  try {
    window.localStorage.setItem(AGENT_STORAGE_KEY, JSON.stringify(profile))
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
