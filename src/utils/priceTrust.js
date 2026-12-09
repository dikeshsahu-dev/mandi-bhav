/**
 * Price trust rules: validation, staleness and abnormal-price guard.
 *
 * A verified agent is not a verified price, so every quote carries its
 * source and update time, stale quotes are flagged, and a modal price
 * far from the current rate is blocked before publishing.
 */
import { getMidPrice } from './format'

export const MAX_PRICE_PER_QUINTAL = 50000
export const ABNORMAL_DEVIATION_LIMIT_PCT = 60
export const STALE_AFTER_HOURS = 6
export const VERY_STALE_AFTER_HOURS = 24

export function getQuoteModal(entry) {
  if (!entry) return 0
  const modal = Number(entry.modalPrice)
  if (Number.isFinite(modal) && modal > 0) return Math.round(modal)
  return Math.round(getMidPrice(entry.minPrice, entry.maxPrice))
}

export function getQuoteAgeHours(updatedAt, now = Date.now()) {
  const timestamp = Number(updatedAt)
  if (!Number.isFinite(timestamp) || timestamp <= 0) return Number.POSITIVE_INFINITY
  return Math.max(0, (Number(now) - timestamp) / 3600000)
}

export function getStaleLevel(updatedAt, now = Date.now()) {
  const ageHours = getQuoteAgeHours(updatedAt, now)
  if (ageHours > VERY_STALE_AFTER_HOURS) return 'veryStale'
  if (ageHours > STALE_AFTER_HOURS) return 'stale'
  return 'fresh'
}

export function formatUpdatedAt(updatedAt) {
  const timestamp = Number(updatedAt)
  if (!Number.isFinite(timestamp) || timestamp <= 0) return ''
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return ''
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  const dd = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${hh}:${mm} ${dd}/${month}/${date.getFullYear()}`
}

function isValidISODate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function validatePriceSubmission({
  agentName,
  minPrice,
  modalPrice,
  maxPrice,
  date,
  currentModal,
  todayISO,
}) {
  const name = String(agentName || '').trim()
  const min = Number(minPrice)
  const modal = Number(modalPrice)
  const max = Number(maxPrice)
  const current = Number(currentModal)

  if (name.length < 2) return { ok: false, errorCode: 'name' }
  if (
    ![min, modal, max].every(Number.isFinite) ||
    min <= 0 ||
    modal <= 0 ||
    max <= 0 ||
    min > MAX_PRICE_PER_QUINTAL ||
    modal > MAX_PRICE_PER_QUINTAL ||
    max > MAX_PRICE_PER_QUINTAL
  ) {
    return { ok: false, errorCode: 'prices' }
  }
  if (max < min) return { ok: false, errorCode: 'range' }
  if (modal < min || modal > max) return { ok: false, errorCode: 'modalRange' }
  if (!isValidISODate(date)) return { ok: false, errorCode: 'date' }
  if (todayISO && date > todayISO) return { ok: false, errorCode: 'futureDate' }

  if (Number.isFinite(current) && current > 0) {
    const deviationPct = Math.abs(((modal - current) / current) * 100)
    if (deviationPct > ABNORMAL_DEVIATION_LIMIT_PCT) {
      return {
        ok: false,
        errorCode: 'abnormal',
        enteredModal: Math.round(modal),
        currentModal: Math.round(current),
        deviationPct: Math.round(deviationPct),
      }
    }
  }

  return {
    ok: true,
    values: {
      agentName: name,
      minPrice: Math.round(min),
      modalPrice: Math.round(modal),
      maxPrice: Math.round(max),
      date,
    },
  }
}
