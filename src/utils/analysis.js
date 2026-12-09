/**
 * Farmer analysis data shaping: trends, mandi comparison bars,
 * seasonal series and the deterministic which-vegetable-to-grow score.
 * All figures derive from posted quotes and labelled sample seasonality;
 * profit is never guaranteed.
 */
import { getSeasonality, seasonalIndexForMonth } from '../data/seasonality'
import { getChangePercent } from './format'
import { getQuoteModal } from './priceTrust'

export function quotesForVegetable(quotes = [], vegetableId, mandi = 'All') {
  return quotes.filter(
    (quote) =>
      quote.vegetableId === vegetableId && (mandi === 'All' || quote.mandi === mandi),
  )
}

function historyOf(quote) {
  const history = Array.isArray(quote?.history7d)
    ? quote.history7d.map(Number).filter((value) => Number.isFinite(value) && value > 0)
    : []
  const modal = getQuoteModal(quote)
  if (history.length === 0) return modal > 0 ? [modal] : []
  const next = [...history]
  if (modal > 0) next[next.length - 1] = modal
  return next
}

// Builds line-chart series. period: '7d' uses real (demo) 7-day history;
// period: 'season' estimates 12 monthly modal prices from the current modal
// and the sample seasonal index. Estimates are labelled as sample in the UI.
export function buildTrendSeries(quotes = [], vegetableId, mandi = 'All', period = '7d', currentMonth = new Date().getMonth()) {
  const all = quotesForVegetable(quotes, vegetableId, mandi)
  // Chhattisgarh-wide board: an All-mandis chart shows the top 6 mandis by
  // modal price so lines stay readable; pick a mandi for its full series.
  const selected =
    mandi === 'All'
      ? [...all].sort((a, b) => getQuoteModal(b) - getQuoteModal(a)).slice(0, 6)
      : all
  return selected.map((quote) => {
    const modal = getQuoteModal(quote)
    const minRatio = modal > 0 && quote.minPrice > 0 ? quote.minPrice / modal : 0.9
    const maxRatio = modal > 0 && quote.maxPrice > 0 ? quote.maxPrice / modal : 1.1
    let points
    if (period === 'season') {
      const currentIndex = seasonalIndexForMonth(vegetableId, currentMonth) || 1
      const { index } = getSeasonality(vegetableId)
      points = index.map((monthIndexValue, month) => {
        const value = Math.round((modal / currentIndex) * monthIndexValue)
        return {
          x: month,
          value,
          min: Math.round(value * minRatio),
          max: Math.round(value * maxRatio),
        }
      })
    } else {
      points = historyOf(quote).map((value, i) => ({
        x: i,
        value: Math.round(value),
        min: Math.round(value * minRatio),
        max: Math.round(value * maxRatio),
      }))
    }
    return { mandi: quote.mandi, quote, points }
  }).filter((series) => series.points.length > 0)
}

export function buildMandiBars(quotes = [], vegetableId) {
  return quotesForVegetable(quotes, vegetableId, 'All')
    .map((quote) => ({
      mandi: quote.mandi,
      modal: Math.round(getQuoteModal(quote)),
      minPrice: quote.minPrice,
      maxPrice: quote.maxPrice,
      changePct: getChangePercent(quote),
      quote,
    }))
    .sort((a, b) => b.modal - a.modal)
}

export function buildSeasonalSeries(vegetableId) {
  const { index } = getSeasonality(vegetableId)
  return index.map((value, month) => ({ month, index: value }))
}

export function volatilityOf(values = []) {
  const clean = values.map(Number).filter((value) => Number.isFinite(value) && value > 0)
  if (clean.length < 2) return 0
  const mean = clean.reduce((sum, value) => sum + value, 0) / clean.length
  if (mean <= 0) return 0
  const variance =
    clean.reduce((sum, value) => sum + (value - mean) ** 2, 0) / clean.length
  return Math.sqrt(variance) / mean
}

export function volatilityLabelKey(volatility) {
  if (volatility < 0.04) return 'analysis.volStable'
  if (volatility < 0.09) return 'analysis.volMedium'
  return 'analysis.volHigh'
}

export function summaryStats(quotes = [], vegetableId) {
  const bars = buildMandiBars(quotes, vegetableId)
  if (bars.length === 0) return null
  const highest = bars[0]
  const averageModal = Math.round(
    bars.reduce((sum, bar) => sum + bar.modal, 0) / bars.length,
  )
  const change7 = Number(
    (bars.reduce((sum, bar) => sum + bar.changePct, 0) / bars.length).toFixed(1),
  )
  const histories = bars.flatMap((bar) => historyOf(bar.quote))
  const volatility = volatilityOf(histories)
  return {
    highest,
    averageModal,
    change7,
    volatility,
    volatilityLabelKey: volatilityLabelKey(volatility),
  }
}

function clamp01(value) {
  return Math.max(0, Math.min(1, value))
}

// Deterministic "which vegetable to grow" scoring from sample data.
// Weights: seasonal fit 30, price level 25, momentum 20, stability 15,
// low spoilage 10. Returns ranked entries with component scores and a
// reason key naming the strongest component.
export function scoreVegetables(quotes = [], vegetables = [], currentMonth = new Date().getMonth()) {
  const rows = vegetables
    .map((vegetable) => {
      const bars = buildMandiBars(quotes, vegetable.id)
      if (bars.length === 0) return null
      const bestModal = bars[0].modal
      const momentum =
        bars.reduce((sum, bar) => sum + bar.changePct, 0) / bars.length
      const histories = bars.flatMap((bar) => historyOf(bar.quote))
      const volatility = volatilityOf(histories)
      const seasonal = seasonalIndexForMonth(vegetable.id, currentMonth)
      const { sowMonths } = getSeasonality(vegetable.id)
      const sowFit = sowMonths.includes(currentMonth) ? 1 : 0.45
      return {
        vegetable,
        bestModal,
        bestMandi: bars[0].mandi,
        momentum: Number(momentum.toFixed(1)),
        volatility,
        seasonalIndex: seasonal,
        sowFit,
        perishability: Number(vegetable.perishability ?? 0.5),
      }
    })
    .filter(Boolean)

  if (rows.length === 0) return []
  const logPrices = rows.map((row) => Math.log(Math.max(row.bestModal, 1)))
  const minLog = Math.min(...logPrices)
  const maxLog = Math.max(...logPrices)
  const logRange = maxLog - minLog || 1

  return rows
    .map((row) => {
      const components = {
        season: clamp01((row.seasonalIndex - 0.8) / 0.5) * 0.6 + row.sowFit * 0.4,
        price: clamp01((Math.log(Math.max(row.bestModal, 1)) - minLog) / logRange),
        momentum: clamp01((row.momentum + 10) / 20),
        stability: clamp01(1 - row.volatility / 0.15),
        spoilage: clamp01(1 - row.perishability),
      }
      const score = Math.round(
        (components.season * 0.3 +
          components.price * 0.25 +
          components.momentum * 0.2 +
          components.stability * 0.15 +
          components.spoilage * 0.1) *
          100,
      )
      const reasonKey = Object.entries(components).sort((a, b) => b[1] - a[1])[0][0]
      return { ...row, components, score, reasonKey: `analysis.reason${reasonKey[0].toUpperCase()}${reasonKey.slice(1)}` }
    })
    .sort((a, b) => b.score - a.score || b.bestModal - a.bestModal)
}
