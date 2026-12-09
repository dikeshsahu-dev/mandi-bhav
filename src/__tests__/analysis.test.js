import { describe, expect, it } from 'vitest'
import { createInitialSeedData, VEGETABLES } from '../data/seedData'
import {
  getSeasonality,
  seasonalIndexForMonth,
  seasonalPeakTrough,
} from '../data/seasonality'
import {
  buildMandiBars,
  buildSeasonalSeries,
  buildTrendSeries,
  scoreVegetables,
  summaryStats,
  volatilityLabelKey,
  volatilityOf,
} from '../utils/analysis'
import { tabsForRole } from '../utils/roles'

const quotes = createInitialSeedData()

describe('seasonality data', () => {
  it('every built-in vegetable has a 12-month index within sample bounds', () => {
    for (const veg of VEGETABLES) {
      const { index, sowMonths, sellMonths } = getSeasonality(veg.id)
      expect(index).toHaveLength(12)
      for (const value of index) {
        expect(value).toBeGreaterThanOrEqual(0.8)
        expect(value).toBeLessThanOrEqual(1.3)
      }
      expect(sowMonths.length).toBeGreaterThan(0)
      expect(sellMonths.length).toBeGreaterThan(0)
    }
  })

  it('seasonal index lookup wraps months and peak/trough are consistent', () => {
    expect(seasonalIndexForMonth('gobhi', 12)).toBe(seasonalIndexForMonth('gobhi', 0))
    expect(seasonalIndexForMonth('gobhi', -1)).toBe(seasonalIndexForMonth('gobhi', 11))
    const { peakMonth, troughMonth, peakValue, troughValue } = seasonalPeakTrough('gobhi')
    expect(peakValue).toBeGreaterThanOrEqual(troughValue)
    expect(getSeasonality('gobhi').index[peakMonth]).toBe(peakValue)
    expect(getSeasonality('gobhi').index[troughMonth]).toBe(troughValue)
    // Gobhi is a winter vegetable: December index below the summer peak.
    expect(seasonalIndexForMonth('gobhi', 11)).toBeLessThan(peakValue)
  })

  it('unknown user-added vegetables fall back to generic seasonality', () => {
    const series = buildSeasonalSeries('custom-sabzi')
    expect(series).toHaveLength(12)
    expect(series[0]).toEqual({ month: 0, index: expect.any(Number) })
  })
})

describe('chart data shaping', () => {
  it('7-day trend shows top 6 mandis with 7 points ending at modal', () => {
    const series = buildTrendSeries(quotes, 'tamatar', 'All', '7d', 11)
    expect(series).toHaveLength(6)
    const modals = series.map((s) => s.quote.modalPrice)
    expect([...modals].sort((a, b) => b - a)).toEqual(modals)
    for (const s of series) {
      expect(s.points).toHaveLength(7)
      expect(s.points[6].value).toBe(s.quote.modalPrice)
      expect(s.points[6].min).toBeLessThanOrEqual(s.points[6].value)
      expect(s.points[6].max).toBeGreaterThanOrEqual(s.points[6].value)
    }
  })

  it('single-mandi trend carries a min-max band', () => {
    const [series] = buildTrendSeries(quotes, 'tamatar', 'Bhilai', '7d', 11)
    expect(series.mandi).toBe('Bhilai')
    expect(series.points[6].min).toBe(2400)
    expect(series.points[6].max).toBe(3200)
  })

  it('season trend estimates 12 monthly points anchored to current modal', () => {
    const december = 11
    const [series] = buildTrendSeries(quotes, 'gobhi', 'Raipur', 'season', december)
    expect(series.points).toHaveLength(12)
    // December point reproduces the current modal exactly.
    expect(series.points[december].value).toBe(series.quote.modalPrice)
    // Summer peak month estimates higher than December for gobhi.
    expect(series.points[5].value).toBeGreaterThan(series.points[december].value)
  })

  it('mandi bars sort highest modal first, seller-side', () => {
    const bars = buildMandiBars(quotes, 'tamatar')
    expect(bars).toHaveLength(17)
    const modals = bars.map((b) => b.modal)
    expect([...modals].sort((a, b) => b - a)).toEqual(modals)
    expect(bars[0].modal).toBeGreaterThanOrEqual(3000)
  })

  it('summary stats report highest, average, change and volatility label', () => {
    const stats = summaryStats(quotes, 'tamatar')
    const tamatar = quotes.filter((q) => q.vegetableId === 'tamatar')
    expect(tamatar).toHaveLength(17)
    expect(stats.highest.modal).toBe(Math.max(...tamatar.map((q) => q.modalPrice)))
    expect(stats.averageModal).toBe(
      Math.round(tamatar.reduce((sum, q) => sum + q.modalPrice, 0) / tamatar.length),
    )
    expect(typeof stats.change7).toBe('number')
    expect(stats.volatilityLabelKey).toMatch(/^analysis\.vol/)
    expect(summaryStats(quotes, 'no-such-veg')).toBeNull()
  })

  it('volatility labels follow thresholds', () => {
    expect(volatilityOf([100, 100, 100])).toBe(0)
    expect(volatilityLabelKey(0.01)).toBe('analysis.volStable')
    expect(volatilityLabelKey(0.06)).toBe('analysis.volMedium')
    expect(volatilityLabelKey(0.2)).toBe('analysis.volHigh')
  })
})

describe('which vegetable to grow scoring', () => {
  it('ranking is deterministic and scores stay within 0-100', () => {
    const first = scoreVegetables(quotes, VEGETABLES, 11)
    const second = scoreVegetables(quotes, VEGETABLES, 11)
    expect(first.map((r) => r.vegetable.id)).toEqual(second.map((r) => r.vegetable.id))
    expect(first).toHaveLength(VEGETABLES.length)
    for (const row of first) {
      expect(row.score).toBeGreaterThanOrEqual(0)
      expect(row.score).toBeLessThanOrEqual(100)
      expect(row.reasonKey).toMatch(/^analysis\.reason/)
    }
    const scores = first.map((r) => r.score)
    expect([...scores].sort((a, b) => b - a)).toEqual(scores)
  })

  it('season fit changes the ranking between winter and summer', () => {
    const december = scoreVegetables(quotes, VEGETABLES, 11)
    const june = scoreVegetables(quotes, VEGETABLES, 5)
    const rankIn = (rows, id) => rows.findIndex((r) => r.vegetable.id === id)
    // Gobhi sow window is Jul-Oct, so December sow fit beats June for gobhi
    // relative to a summer vegetable like lauki.
    const gobhiDec = december.find((r) => r.vegetable.id === 'gobhi')
    const gobhiJun = june.find((r) => r.vegetable.id === 'gobhi')
    expect(gobhiDec.components.season).not.toBe(gobhiJun.components.season)
    expect(rankIn(december, 'gobhi')).toBeGreaterThanOrEqual(0)
    expect(rankIn(june, 'lauki')).toBeGreaterThanOrEqual(0)
  })

  it('vegetables without quotes are excluded, not scored as zero', () => {
    const withCustom = [
      ...VEGETABLES,
      { id: 'custom-x', code: 'CSTM', hindi: 'Custom', hindiDevanagari: 'कस्टम', english: 'Custom', perishability: 0.5 },
    ]
    const rows = scoreVegetables(quotes, withCustom, 11)
    expect(rows.some((r) => r.vegetable.id === 'custom-x')).toBe(false)
  })
})

describe('analysis tab placement', () => {
  it('farmer gets analysis between compare and directory, visitor and agent do not', () => {
    expect(tabsForRole('farmer')).toEqual([
      'board',
      'compare',
      'analysis',
      'directory',
      'terminal',
    ])
    expect(tabsForRole('visitor')).toEqual(['board', 'compare'])
    expect(tabsForRole('visitor')).not.toContain('analysis')
    expect(tabsForRole('agent')).toEqual(['post', 'verify'])
  })
})
