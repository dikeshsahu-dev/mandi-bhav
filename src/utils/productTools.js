import { formatDisplayDate, formatINR } from './format'
import { getQuoteModal, getStaleLevel } from './priceTrust'

export const FAVOURITES_KEY = 'mandi_bhav_favourites_v1'
export const PRICE_ALERTS_KEY = 'mandi_bhav_price_alerts_v1'
export const DECISION_HISTORY_KEY = 'mandi_bhav_decision_history_v1'
export const PREFERRED_PLACE_KEY = 'mandi_bhav_preferred_place_v1'
export const SUSPICIOUS_REPORTS_KEY = 'mandi_bhav_suspicious_reports_v1'
export const AGENT_SUBMISSIONS_KEY = 'mandi_bhav_agent_submissions_v1'
export const SITE_URL = 'https://mandi-bhav-drab.vercel.app'

const cleanText = (value, max = 80) =>
  typeof value === 'string' ? value.trim().slice(0, max) : ''
const cleanId = (value) => cleanText(value, 60).replace(/[^\w-]/g, '')
const cleanPrice = (value) => {
  const number = Number(value)
  return Number.isFinite(number) && number > 0 && number <= 50000
    ? Math.round(number)
    : null
}
const cleanTime = (value, fallback = Date.now()) => {
  const number = Number(value)
  return Number.isFinite(number) && number > 0 && number <= Date.now() + 86400000
    ? number
    : fallback
}

function loadJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function saveJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage can be blocked; the in-memory state still works for this session.
  }
  return value
}

export function favouriteKey(vegetableId, mandi) {
  return `${cleanId(vegetableId)}|${cleanText(mandi, 60)}`
}

export function sanitizeFavourites(value) {
  if (!Array.isArray(value)) return []
  return [...new Set(value.map((item) => cleanText(item, 140)).filter((item) => item.includes('|')))].slice(0, 100)
}

export function toggleFavourite(favourites, vegetableId, mandi) {
  const key = favouriteKey(vegetableId, mandi)
  const current = sanitizeFavourites(favourites)
  return current.includes(key)
    ? current.filter((item) => item !== key)
    : [key, ...current].slice(0, 100)
}

export const loadFavourites = () => sanitizeFavourites(loadJson(FAVOURITES_KEY, []))
export const saveFavourites = (value) => saveJson(FAVOURITES_KEY, sanitizeFavourites(value))

export function sanitizePriceAlerts(value) {
  if (!Array.isArray(value)) return []
  const seen = new Set()
  const alerts = []
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const vegetableId = cleanId(item.vegetableId)
    const mandi = cleanText(item.mandi, 60)
    const targetPrice = cleanPrice(item.targetPrice)
    const direction = item.direction === 'below' ? 'below' : 'above'
    if (!vegetableId || !mandi || !targetPrice) continue
    const id = cleanId(item.id) || `${vegetableId}-${mandi}-${direction}-${targetPrice}`
    if (seen.has(id)) continue
    seen.add(id)
    alerts.push({
      id,
      vegetableId,
      mandi,
      targetPrice,
      direction,
      createdAt: cleanTime(item.createdAt),
    })
  }
  return alerts.slice(0, 50)
}

export function addPriceAlert(alerts, alert) {
  const next = sanitizePriceAlerts([
    { ...alert, id: alert.id || `alert-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, createdAt: alert.createdAt || Date.now() },
    ...sanitizePriceAlerts(alerts),
  ])
  return next
}

export function evaluatePriceAlerts(alerts, quotes) {
  return sanitizePriceAlerts(alerts).map((alert) => {
    const quote = quotes.find(
      (entry) => entry.vegetableId === alert.vegetableId && entry.mandi === alert.mandi,
    )
    const currentPrice = quote ? getQuoteModal(quote) : null
    const triggered = Boolean(
      currentPrice &&
        (alert.direction === 'below'
          ? currentPrice <= alert.targetPrice
          : currentPrice >= alert.targetPrice),
    )
    return { ...alert, currentPrice, triggered }
  })
}

export const loadPriceAlerts = () => sanitizePriceAlerts(loadJson(PRICE_ALERTS_KEY, []))
export const savePriceAlerts = (value) =>
  saveJson(PRICE_ALERTS_KEY, sanitizePriceAlerts(value))

export function sanitizeDecisionHistory(value) {
  if (!Array.isArray(value)) return []
  return value
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({
      id: cleanId(item.id) || `decision-${cleanTime(item.createdAt)}`,
      vegetableId: cleanId(item.vegetableId),
      vegetableLabel: cleanText(item.vegetableLabel, 80),
      quantity: Math.max(1, Math.min(500, Number(item.quantity) || 1)),
      originLabel: cleanText(item.originLabel, 80),
      winnerMandi: cleanText(item.winnerMandi, 60),
      netRealization: Math.round(Number(item.netRealization) || 0),
      netPerQuintal: Math.round(Number(item.netPerQuintal) || 0),
      createdAt: cleanTime(item.createdAt),
    }))
    .filter((item) => item.vegetableId && item.winnerMandi && item.netRealization > 0)
    .slice(0, 5)
}

export function addDecisionHistory(history, entry) {
  const current = sanitizeDecisionHistory(history)
  const nextEntry = sanitizeDecisionHistory([
    { ...entry, id: entry.id || `decision-${Date.now()}`, createdAt: entry.createdAt || Date.now() },
  ])[0]
  if (!nextEntry) return current
  const signature = (item) =>
    [item.vegetableId, item.quantity, item.originLabel, item.winnerMandi, item.netRealization].join('|')
  if (current[0] && signature(current[0]) === signature(nextEntry)) return current
  return [nextEntry, ...current].slice(0, 5)
}

export const loadDecisionHistory = () =>
  sanitizeDecisionHistory(loadJson(DECISION_HISTORY_KEY, []))
export const saveDecisionHistory = (value) =>
  saveJson(DECISION_HISTORY_KEY, sanitizeDecisionHistory(value))

export function sanitizePreferredPlace(value) {
  return cleanText(value, 80)
}
export const loadPreferredPlace = () => {
  try {
    return sanitizePreferredPlace(window.localStorage.getItem(PREFERRED_PLACE_KEY) || '')
  } catch {
    return ''
  }
}
export const savePreferredPlace = (value) => {
  const clean = sanitizePreferredPlace(value)
  try {
    if (clean) window.localStorage.setItem(PREFERRED_PLACE_KEY, clean)
    else window.localStorage.removeItem(PREFERRED_PLACE_KEY)
  } catch {
    // Ignore blocked storage.
  }
  return clean
}

export function sanitizeSuspiciousReports(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  const reports = {}
  for (const [key, count] of Object.entries(value)) {
    const cleanKey = cleanText(key, 140)
    const cleanCount = Math.max(0, Math.min(999, Math.round(Number(count) || 0)))
    if (cleanKey && cleanCount > 0) reports[cleanKey] = cleanCount
  }
  return reports
}

export function addSuspiciousReport(reports, quoteId) {
  const current = sanitizeSuspiciousReports(reports)
  const key = cleanText(quoteId, 140)
  if (!key) return current
  return { ...current, [key]: (current[key] || 0) + 1 }
}

export const loadSuspiciousReports = () =>
  sanitizeSuspiciousReports(loadJson(SUSPICIOUS_REPORTS_KEY, {}))
export const saveSuspiciousReports = (value) =>
  saveJson(SUSPICIOUS_REPORTS_KEY, sanitizeSuspiciousReports(value))

export function sanitizeAgentSubmissions(value) {
  if (!Array.isArray(value)) return []
  const seen = new Set()
  const submissions = []
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const vegetableId = cleanId(item.vegetableId)
    const mandi = cleanText(item.mandi, 60)
    const minPrice = cleanPrice(item.minPrice)
    const modalPrice = cleanPrice(item.modalPrice)
    const maxPrice = cleanPrice(item.maxPrice)
    if (!vegetableId || !mandi || !minPrice || !modalPrice || !maxPrice) continue
    if (!(minPrice <= modalPrice && modalPrice <= maxPrice)) continue
    const submittedAt = cleanTime(item.submittedAt)
    const id = cleanId(item.id) || `${vegetableId}-${mandi}-${submittedAt}`
    if (seen.has(id)) continue
    seen.add(id)
    submissions.push({
      id,
      vegetableId,
      vegetableLabel: cleanText(item.vegetableLabel, 80),
      mandi,
      minPrice,
      modalPrice,
      maxPrice,
      agentName: cleanText(item.agentName, 80),
      date: /^\d{4}-\d{2}-\d{2}$/.test(String(item.date || '')) ? item.date : '',
      submittedAt,
      staleLevel: getStaleLevel(submittedAt),
    })
  }
  return submissions.sort((a, b) => b.submittedAt - a.submittedAt).slice(0, 50)
}

export function addAgentSubmission(submissions, submission) {
  return sanitizeAgentSubmissions([
    {
      ...submission,
      id: submission.id || `submission-${Date.now()}`,
      submittedAt: submission.submittedAt || Date.now(),
    },
    ...sanitizeAgentSubmissions(submissions),
  ])
}

export function submissionStaleLevel(submission, now = Date.now()) {
  return getStaleLevel(submission?.submittedAt, now)
}

export const loadAgentSubmissions = () =>
  sanitizeAgentSubmissions(loadJson(AGENT_SUBMISSIONS_KEY, []))
export const saveAgentSubmissions = (value) =>
  saveJson(AGENT_SUBMISSIONS_KEY, sanitizeAgentSubmissions(value))

export function buildPriceShareText({ vegetable, entry }) {
  const modal = getQuoteModal(entry)
  return [
    'DigiMandi (Sabji ka Sensex) — Mandi Bhav',
    `${vegetable.hindi} (${vegetable.english}) · ${entry.mandi} mandi`,
    `Modal bhav: ${formatINR(modal)} per quintal`,
    `Range: ${formatINR(entry.minPrice)}–${formatINR(entry.maxPrice)} per quintal`,
    `Date: ${formatDisplayDate(entry.date)}`,
    entry.source === 'govt'
      ? 'Sarkari bhav hai. Source: AGMARKNET / data.gov.in.'
      : entry.isDemo
        ? 'Demo/sample data hai, asli bhav nahi hai.'
        : 'Agent dwara dala gaya bhav hai.',
    SITE_URL,
  ].join('\n')
}

export function buildDecisionShareText({ vegetable, quantity, originLabel, best }) {
  return [
    'DigiMandi (Sabji ka Sensex) — Mandi Agent salah',
    `${vegetable.hindi} (${vegetable.english}) · ${quantity} quintal · ${originLabel} se`,
    `Salah: ${best.mandi} mandi me bechein`,
    `Shudh rakam: ${formatINR(best.netRealization)} (${formatINR(best.netPerQuintal)} per quintal)`,
    'Demo/sample data par aadharit hisaab hai.',
    SITE_URL,
  ].join('\n')
}

export function whatsappShareUrl(text) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}

function csvCell(value) {
  const text = String(value ?? '')
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function buildPricesCsv({ quotes, vegetables }) {
  const vegById = new Map(vegetables.map((veg) => [veg.id, veg]))
  const rows = [
    ['DigiMandi (Sabji ka Sensex) — Mandi Bhav report'],
    ['Vegetable', 'Vegetable English', 'Mandi', 'Min INR/quintal', 'Modal INR/quintal', 'Max INR/quintal', 'Source', 'Source type', 'Updated at', 'Date'],
    ...quotes.map((entry) => {
      const veg = vegById.get(entry.vegetableId)
      return [
        veg?.hindi || entry.vegetableId,
        veg?.english || '',
        entry.mandi,
        entry.minPrice,
        getQuoteModal(entry),
        entry.maxPrice,
        entry.agentName,
        entry.source === 'govt' ? 'Government AGMARKNET' : entry.isDemo ? 'Demo sample' : 'Agent submitted',
        new Date(entry.updatedAt).toISOString(),
        entry.date,
      ]
    }),
  ]
  return rows.map((row) => row.map(csvCell).join(',')).join('\n')
}

export function downloadTextFile(filename, text, type = 'text/csv;charset=utf-8') {
  const blob = new Blob([`\uFEFF${text}`], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}
