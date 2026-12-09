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

export function buildSabjiIndex(quotes = [], mandi = 'All') {
  const scoped = mandi && mandi !== 'All' ? quotes.filter((quote) => quote.mandi === mandi) : quotes
  const latest = latestQuotePerVegetable(scoped)
  if (latest.length === 0) {
    return { value: 1000, changePct: 0, history: [1000, 1000], gainers: [], losers: [], gainersCount: 0, losersCount: 0, vegetableCount: 0, mandi: mandi || 'All' }
  }

  const changePct = Number(
    (latest.reduce((sum, item) => sum + item.changePct, 0) / latest.length).toFixed(1),
  )
  const value = Math.round(1000 * (1 + changePct / 100))

  const history = Array.from({ length: 7 }, (_, dayIndex) => {
    const ratios = latest
      .map(({ entry }) => {
        const series = Array.isArray(entry.history7d) ? entry.history7d : []
        const first = Number(series[0])
        const current = dayIndex === 6 ? getQuoteModal(entry) : Number(series[dayIndex])
        return first > 0 && current > 0 ? current / first : null
      })
      .filter((ratio) => ratio !== null)
    if (ratios.length === 0) return 1000
    return Math.round(1000 * (ratios.reduce((sum, ratio) => sum + ratio, 0) / ratios.length))
  })

  const ranked = [...latest].sort((a, b) => b.changePct - a.changePct)
  return {
    value,
    changePct,
    history,
    gainers: ranked.filter((item) => item.changePct > 0).slice(0, 2),
    losers: ranked.filter((item) => item.changePct < 0).slice(-2).reverse(),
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
    hourCycle: 'h23',
  }).formatToParts(now)
  const hour = Number(parts.find((part) => part.type === 'hour')?.value || 0)
  const minute = Number(parts.find((part) => part.type === 'minute')?.value || 0)
  return {
    isOpen: hour >= 6 && hour < 14,
    timeLabel: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
  }
}
