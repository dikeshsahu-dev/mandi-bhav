/**
 * Sabji Index computation.
 *
 * Index points are anchored so an average modal price of Rs 3,000 per
 * quintal equals 1,000 points, letting a farmer read overall mandi
 * movement, gainers and losers at a glance for the selected mandi.
 */
import { VEGETABLES } from '../data/seedData'
import { getChangePercent } from './format'
import { getQuoteModal } from './priceTrust'

export function latestQuotePerVegetable(quotes = []) {
  return VEGETABLES.map((vegetable) => {
    const entry = quotes
      .filter((quote) => quote.vegetableId === vegetable.id)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0]
    return entry ? { vegetable, entry, changePct: getChangePercent(entry) } : null
  }).filter(Boolean)
}

// Sensex-style points: 1000 points = a Rs 3,000/quintal average modal level
// (the seed mandis average close to that), so a costlier mandi sits above
// 1000 and a cheaper one below. Yesterday's average level is the base, so
// pointsChange tracks the overall growth % exactly.
const REFERENCE_MODAL = 3000

function yesterdayModal(entry) {
  const series = Array.isArray(entry.history7d) ? entry.history7d : []
  const yesterday = Number(series[series.length - 2])
  return Number.isFinite(yesterday) && yesterday > 0 ? yesterday : getQuoteModal(entry)
}

export function buildSabjiIndex(quotes = [], mandi = 'All') {
  const scoped = mandi && mandi !== 'All' ? quotes.filter((quote) => quote.mandi === mandi) : quotes
  const latest = latestQuotePerVegetable(scoped)
  if (latest.length === 0) {
    return { value: 1000, indexPoints: 1000, previousPoints: 1000, pointsChange: 0, changePct: 0, history: [1000, 1000], gainers: [], losers: [], topGainer: null, topLoser: null, gainersCount: 0, losersCount: 0, vegetableCount: 0, mandi: mandi || 'All' }
  }

  const changePct = Number(
    (latest.reduce((sum, item) => sum + item.changePct, 0) / latest.length).toFixed(1),
  )
  const avgModal = latest.reduce((sum, item) => sum + getQuoteModal(item.entry), 0) / latest.length
  const avgYesterdayModal =
    latest.reduce((sum, item) => sum + yesterdayModal(item.entry), 0) / latest.length
  const levelFactor = Math.min(2, Math.max(0.5, avgModal / REFERENCE_MODAL))
  const previousPoints = Math.round(1000 * (avgYesterdayModal / REFERENCE_MODAL))
  const indexPoints = Math.round(previousPoints * (1 + changePct / 100))
  const pointsChange = indexPoints - previousPoints
  const value = indexPoints

  const history = Array.from({ length: 7 }, (_, dayIndex) => {
    const ratios = latest
      .map(({ entry }) => {
        const series = Array.isArray(entry.history7d) ? entry.history7d : []
        const first = Number(series[0])
        const current = dayIndex === 6 ? getQuoteModal(entry) : Number(series[dayIndex])
        return first > 0 && current > 0 ? current / first : null
      })
      .filter((ratio) => ratio !== null)
    if (ratios.length === 0) return Math.round(1000 * levelFactor)
    return Math.round(1000 * levelFactor * (ratios.reduce((sum, ratio) => sum + ratio, 0) / ratios.length))
  })
  history[history.length - 1] = indexPoints

  const ranked = [...latest].sort((a, b) => b.changePct - a.changePct)
  return {
    value,
    indexPoints,
    previousPoints,
    pointsChange,
    changePct,
    history,
    gainers: ranked.filter((item) => item.changePct > 0).slice(0, 2),
    losers: ranked.filter((item) => item.changePct < 0).slice(-2).reverse(),
    topGainer: ranked[0].changePct > 0 ? ranked[0] : null,
    topLoser: ranked[ranked.length - 1].changePct < 0 ? ranked[ranked.length - 1] : null,
    gainersCount: ranked.filter((item) => item.changePct > 0).length,
    losersCount: ranked.filter((item) => item.changePct < 0).length,
    vegetableCount: latest.length,
    mandi: mandi || 'All',
  }
}

export function getIstMarketStatus(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const hour = Number(parts.find((part) => part.type === 'hour')?.value || 0)
  const minute = Number(parts.find((part) => part.type === 'minute')?.value || 0)
  const second = Number(parts.find((part) => part.type === 'second')?.value || 0)
  const timeLabel = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
  return {
    isOpen: hour >= 6 && hour < 14,
    timeLabel,
    timeLabelWithSeconds: `${timeLabel}:${String(second).padStart(2, '0')}`,
  }
}
