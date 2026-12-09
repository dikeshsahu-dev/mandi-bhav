export const GOV_API_KEY_STORAGE_KEY = 'mandi_bhav_data_gov_in_key_v1'
export const GOV_RESOURCE_ID = '9ef84268-d588-465a-a308-a864a43d0070'
export const GOV_API_BASE = `https://api.data.gov.in/resource/${GOV_RESOURCE_ID}`
import { MANDIS } from '../data/seedData'

// Government data is an optional cross-check; agent-entered prices are
// the primary source. Cross-check covers the seeded Chhattisgarh mandis.
export const TARGET_MARKETS = MANDIS

const cleanText = (value, max = 100) =>
  typeof value === 'string' ? value.trim().slice(0, max) : String(value ?? '').trim().slice(0, max)

function slug(value) {
  return cleanText(value, 80)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function cleanPrice(value) {
  const number = Number(String(value ?? '').replace(/,/g, ''))
  return Number.isFinite(number) && number > 0 && number <= 50000
    ? Math.round(number)
    : null
}

export function normalizeArrivalDate(value) {
  const text = cleanText(value, 20)
  const dmy = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/)
  if (dmy) {
    const [, day, month, year] = dmy
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text
  return ''
}

export function normalizeGovRecord(record) {
  if (!record || typeof record !== 'object') return null
  const state = cleanText(record.state)
  const district = cleanText(record.district)
  const market = cleanText(record.market)
  const commodity = cleanText(record.commodity)
  const variety = cleanText(record.variety)
  const arrivalDate = normalizeArrivalDate(record.arrival_date || record.arrivalDate)
  const minPrice = cleanPrice(record.min_price ?? record.minPrice)
  const maxPrice = cleanPrice(record.max_price ?? record.maxPrice)
  const modalPrice = cleanPrice(record.modal_price ?? record.modalPrice)
  if (!market || !commodity || !minPrice || !maxPrice || !modalPrice) return null
  if (!(minPrice <= modalPrice && modalPrice <= maxPrice)) return null

  return {
    id: `govt-${slug(commodity)}-${slug(market)}-${arrivalDate || 'latest'}`,
    vegetableId: slug(commodity),
    vegetableLabel: commodity,
    variety,
    state,
    district,
    mandi: market,
    market,
    minPrice,
    modalPrice,
    maxPrice,
    history7d: Array.from({ length: 7 }, () => modalPrice),
    date: arrivalDate,
    arrivalDate,
    updatedAt: arrivalDate ? new Date(`${arrivalDate}T00:00:00`).getTime() : Date.now(),
    agentName: 'AGMARKNET',
    isVerified: false,
    verifiedIdLabel: 'data.gov.in',
    isDemo: false,
    source: 'govt',
    sourceLabel: 'AGMARKNET / data.gov.in',
  }
}

export function filterTargetMarkets(records) {
  return records.filter((record) =>
    TARGET_MARKETS.some((market) =>
      record.market.toLowerCase().includes(market.toLowerCase()),
    ),
  )
}

export function buildGovApiUrl({ apiKey, state = 'Chhattisgarh', district, market, commodity, limit = 100 }) {
  const params = new URLSearchParams({
    'api-key': apiKey,
    format: 'json',
    limit: String(Math.max(1, Math.min(1000, Number(limit) || 100))),
  })
  if (state) params.set('filters[state]', state)
  if (district) params.set('filters[district]', district)
  if (market) params.set('filters[market]', market)
  if (commodity) params.set('filters[commodity]', commodity)
  return `${GOV_API_BASE}?${params.toString()}`
}

export async function fetchGovPrices({
  apiKey,
  state = 'Chhattisgarh',
  district,
  market,
  commodity,
  limit = 100,
  fetchImpl = globalThis.fetch,
} = {}) {
  const key = cleanText(apiKey, 300)
  if (!key) return { status: 'no-key', records: [], total: 0 }
  if (typeof fetchImpl !== 'function') {
    return { status: 'network-error', records: [], total: 0 }
  }

  try {
    const response = await fetchImpl(
      buildGovApiUrl({ apiKey: key, state, district, market, commodity, limit }),
      { headers: { Accept: 'application/json' } },
    )
    if (response.status === 401 || response.status === 403) {
      return { status: 'invalid-key', records: [], total: 0 }
    }
    if (!response.ok) return { status: 'network-error', records: [], total: 0 }
    const payload = await response.json()
    if (payload?.success === false || payload?.error) {
      const message = cleanText(payload.message || payload.error, 200).toLowerCase()
      return {
        status: message.includes('key') || message.includes('auth') ? 'invalid-key' : 'network-error',
        records: [],
        total: 0,
      }
    }
    const rawRecords = Array.isArray(payload?.records) ? payload.records : []
    const records = rawRecords.map(normalizeGovRecord).filter(Boolean)
    if (records.length === 0) return { status: 'empty', records: [], total: 0 }
    return {
      status: 'ok',
      records,
      total: Number(payload.total) || records.length,
    }
  } catch {
    return { status: 'network-error', records: [], total: 0 }
  }
}

export function loadGovApiKey() {
  try {
    return cleanText(window.localStorage.getItem(GOV_API_KEY_STORAGE_KEY) || '', 300)
  } catch {
    return ''
  }
}

export function saveGovApiKey(apiKey) {
  const key = cleanText(apiKey, 300)
  try {
    if (key) window.localStorage.setItem(GOV_API_KEY_STORAGE_KEY, key)
    else window.localStorage.removeItem(GOV_API_KEY_STORAGE_KEY)
  } catch {
    // The key remains only in memory for this session if storage is blocked.
  }
  return key
}

export function clearGovApiKey() {
  return saveGovApiKey('')
}
