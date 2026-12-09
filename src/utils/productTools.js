import { formatDisplayDate, formatINR } from './format'
import { districtName, mandiName, vegName } from './localizedNames'
import { getQuoteModal, getStaleLevel } from './priceTrust'

export const FAVOURITES_KEY = 'mandi_bhav_favourites_v1'
export const PRICE_ALERTS_KEY = 'mandi_bhav_price_alerts_v1'
export const DECISION_HISTORY_KEY = 'mandi_bhav_decision_history_v1'
export const PREFERRED_PLACE_KEY = 'mandi_bhav_preferred_place_v1'
export const PREFERRED_PLACE_DETAILS_KEY = 'mandi_bhav_preferred_place_details_v1'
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
      originId: cleanId(item.originId),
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
    [item.vegetableId, item.quantity, item.originId || item.originLabel, item.winnerMandi, item.netRealization].join('|')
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
export function sanitizePlaceDetails(value) {
  if (!value || typeof value !== 'object') return null
  const name = cleanText(value.name, 80)
  const lat = Number(value.lat)
  const lng = Number(value.lng)
  if (!name || !Number.isFinite(lat) || !Number.isFinite(lng)) return null
  if (lat < 6 || lat > 38 || lng < 68 || lng > 98) return null
  return {
    name,
    district: cleanText(value.district, 60),
    state: cleanText(value.state, 60),
    label: cleanText(value.label, 160),
    lat,
    lng,
  }
}
export const loadPreferredPlaceDetails = () =>
  sanitizePlaceDetails(loadJson(PREFERRED_PLACE_DETAILS_KEY, null))
export const savePreferredPlaceDetails = (value) => {
  const clean = sanitizePlaceDetails(value)
  try {
    if (clean) window.localStorage.setItem(PREFERRED_PLACE_DETAILS_KEY, JSON.stringify(clean))
    else window.localStorage.removeItem(PREFERRED_PLACE_DETAILS_KEY)
  } catch {
    // Ignore blocked storage.
  }
  return clean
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

const FALLBACK_LABELS = {
  en: {
    'brand.name': 'DigiMandi',
    'brand.tagline': 'Sabji ka Sensex',
    'alert.vegetable': 'Vegetable',
    'alert.mandi': 'Mandi',
    'gov.district': 'District',
    'post.minPrice': 'Minimum price (₹ per quintal)',
    'post.modalPrice': 'Modal price (₹ per quintal)',
    'post.maxPrice': 'Maximum price (₹ per quintal)',
    'compare.reportingAgent': 'Reporting Agent',
    'gov.source': 'Source',
    'price.updated': 'Updated',
    'post.date': 'Date',
    'price.todayRange': 'Today’s Range (Per Quintal)',
    'common.perQuintal': 'Per Quintal',
    'terminal.sellAt': 'Sell at {mandi} Mandi',
    'terminal.netTotalLabel': 'Net Total',
    'terminal.dispatchOrigin': 'Dispatch Origin',
    'terminal.lotVolume': 'Quantity (Quintals)',
    'board.sourceDemo': 'Demo Data',
    'board.sourceAgent': 'Agent Submitted',
    'board.sourceGovt': 'Government Price',
    'share.demoNote': 'Demo/sample data, not a real price.',
    'share.agentNote': 'Price entered by the agent.',
    'share.govtNote': 'Government price. Source: data.gov.in.',
    'share.decisionNote': 'Calculation based on demo/sample data.',
  },
  hi: {
    'brand.name': 'DigiMandi',
    'brand.tagline': 'सब्ज़ी का सेंसेक्स',
    'alert.vegetable': 'सब्जी',
    'alert.mandi': 'मंडी',
    'gov.district': 'जिला',
    'post.minPrice': 'न्यूनतम भाव (₹ प्रति क्विंटल)',
    'post.modalPrice': 'मोडल भाव (₹ प्रति क्विंटल)',
    'post.maxPrice': 'अधिकतम भाव (₹ प्रति क्विंटल)',
    'compare.reportingAgent': 'भाव देने वाले एजेंट',
    'gov.source': 'स्रोत',
    'price.updated': 'अपडेट',
    'post.date': 'तारीख़',
    'price.todayRange': 'आज का दायरा (प्रति क्विंटल)',
    'common.perQuintal': 'प्रति क्विंटल',
    'terminal.sellAt': '{mandi} मंडी में बेचिए',
    'terminal.netTotalLabel': 'कुल शुद्ध राशि',
    'terminal.dispatchOrigin': 'भेजने की जगह',
    'terminal.lotVolume': 'मात्रा (क्विंटल)',
    'board.sourceDemo': 'डेमो डेटा',
    'board.sourceAgent': 'एजेंट द्वारा डाला गया',
    'board.sourceGovt': 'सरकारी भाव',
    'share.demoNote': 'डेमो/नमूना डेटा है, असली भाव नहीं है।',
    'share.agentNote': 'एजेंट द्वारा डाला गया भाव है।',
    'share.govtNote': 'सरकारी भाव है। स्रोत: data.gov.in।',
    'share.decisionNote': 'डेमो/नमूना डेटा पर आधारित हिसाब है।',
  },
}

function labeler(language, t) {
  const fallback = FALLBACK_LABELS[language] || FALLBACK_LABELS.en
  return (key, vars) => {
    let template = typeof t === 'function' ? t(key, vars) : null
    if (!template || template === key) template = fallback[key] || key
    if (!vars) return template
    return template.replace(/\{(\w+)\}/g, (match, name) =>
      vars[name] !== undefined ? String(vars[name]) : match,
    )
  }
}

export function buildPriceShareText({ vegetable, entry, language = 'hi', t }) {
  const label = labeler(language, t)
  const modal = getQuoteModal(entry)
  return [
    `${label('brand.name')} (${label('brand.tagline')})`,
    `${vegName(vegetable, language)} · ${mandiName(entry.mandi, language, t)} ${label('alert.mandi')}`,
    `${label('post.modalPrice')}: ${formatINR(modal)}`,
    `${label('price.todayRange')}: ${formatINR(entry.minPrice)}–${formatINR(entry.maxPrice)}`,
    `${label('post.date')}: ${formatDisplayDate(entry.date)}`,
    entry.source === 'govt'
      ? label('share.govtNote')
      : entry.isDemo
        ? label('share.demoNote')
        : label('share.agentNote'),
    SITE_URL,
  ].join('\n')
}

export function buildDecisionShareText({
  vegetable,
  quantity,
  originLabel,
  best,
  language = 'hi',
  t,
}) {
  const label = labeler(language, t)
  return [
    `${label('brand.name')} (${label('brand.tagline')})`,
    `${vegName(vegetable, language)} · ${label('terminal.lotVolume')}: ${quantity} · ${label('terminal.dispatchOrigin')}: ${originLabel}`,
    label('terminal.sellAt', { mandi: mandiName(best.mandi, language, t) }),
    `${label('terminal.netTotalLabel')}: ${formatINR(best.netRealization)} (${formatINR(best.netPerQuintal)} ${label('common.perQuintal')})`,
    label('share.decisionNote'),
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

export function buildPricesCsv({ quotes, vegetables, language = 'hi', t }) {
  const label = labeler(language, t)
  const vegById = new Map(vegetables.map((veg) => [veg.id, veg]))
  const rows = [
    [`${label('brand.name')} (${label('brand.tagline')}) — CSV`],
    [
      label('alert.vegetable'),
      label('alert.mandi'),
      label('gov.district'),
      label('post.minPrice'),
      label('post.modalPrice'),
      label('post.maxPrice'),
      label('compare.reportingAgent'),
      label('gov.source'),
      label('price.updated'),
      label('post.date'),
    ],
    ...quotes.map((entry) => {
      const veg = vegById.get(entry.vegetableId)
      return [
        veg ? vegName(veg, language) : vegName(entry.vegetableId, language),
        mandiName(entry.mandi, language, t),
        districtName(entry.district || '', language),
        entry.minPrice,
        getQuoteModal(entry),
        entry.maxPrice,
        entry.agentName,
        entry.source === 'govt'
          ? label('board.sourceGovt')
          : entry.isDemo
            ? label('board.sourceDemo')
            : label('board.sourceAgent'),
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
