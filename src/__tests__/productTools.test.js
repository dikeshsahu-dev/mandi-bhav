import { describe, expect, it } from 'vitest'
import {
  addDecisionHistory,
  addPriceAlert,
  buildDecisionShareText,
  buildPriceShareText,
  buildPricesCsv,
  evaluatePriceAlerts,
  favouriteKey,
  sanitizeDecisionHistory,
  sanitizeFavourites,
  submissionStaleLevel,
  toggleFavourite,
  whatsappShareUrl,
} from '../utils/productTools'

describe('favourites', () => {
  it('toggles vegetable and mandi pairs and sanitizes stored values', () => {
    const key = favouriteKey('tomato', 'Bhilai')
    expect(toggleFavourite([], 'tomato', 'Bhilai')).toEqual([key])
    expect(toggleFavourite([key], 'tomato', 'Bhilai')).toEqual([])
    expect(sanitizeFavourites([key, key, 'bad', 42, 'onion|Durg'])).toEqual([
      key,
      'onion|Durg',
    ])
  })
})

describe('price alerts', () => {
  const quotes = [
    { vegetableId: 'tomato', mandi: 'Bhilai', modalPrice: 1800 },
    { vegetableId: 'onion', mandi: 'Durg', modalPrice: 900 },
  ]

  it('triggers above and below target prices from current modal prices', () => {
    let alerts = addPriceAlert([], {
      vegetableId: 'tomato',
      mandi: 'Bhilai',
      targetPrice: 1700,
      direction: 'above',
    })
    alerts = addPriceAlert(alerts, {
      vegetableId: 'onion',
      mandi: 'Durg',
      targetPrice: 1000,
      direction: 'below',
    })
    const evaluated = evaluatePriceAlerts(alerts, quotes)
    expect(evaluated.map((alert) => alert.triggered)).toEqual([true, true])
    expect(evaluated.map((alert) => alert.currentPrice)).toEqual([900, 1800])
  })

  it('does not trigger when the target has not been crossed', () => {
    const alerts = addPriceAlert([], {
      vegetableId: 'tomato',
      mandi: 'Bhilai',
      targetPrice: 2000,
      direction: 'above',
    })
    expect(evaluatePriceAlerts(alerts, quotes)[0].triggered).toBe(false)
  })
})

describe('decision history', () => {
  it('keeps the last five decisions and suppresses an identical consecutive run', () => {
    let history = []
    for (let index = 0; index < 7; index += 1) {
      history = addDecisionHistory(history, {
        vegetableId: 'tomato',
        vegetableLabel: 'टमाटर / Tomato',
        quantity: index + 1,
        originLabel: 'Bhilai side',
        winnerMandi: 'Raipur',
        netRealization: 10000 + index,
        netPerQuintal: 1800,
        createdAt: 1000 + index,
      })
    }
    expect(history).toHaveLength(5)
    expect(history[0].quantity).toBe(7)
    const duplicate = addDecisionHistory(history, { ...history[0], createdAt: 9999 })
    expect(duplicate).toEqual(history)
    expect(sanitizeDecisionHistory([{ bad: true }, ...history])).toHaveLength(5)
  })
})

describe('share, CSV and submission status', () => {
  const vegetable = { id: 'tomato', hindi: 'टमाटर', english: 'Tomato' }
  const entry = {
    id: 'tomato-bhilai',
    vegetableId: 'tomato',
    mandi: 'Bhilai',
    minPrice: 1500,
    modalPrice: 1800,
    maxPrice: 2100,
    agentName: 'Demo Agent',
    isDemo: true,
    source: 'demo',
    date: '2026-12-09',
    updatedAt: Date.UTC(2026, 11, 9, 6, 30),
  }

  it('builds Hindi-first WhatsApp text with source and site URL', () => {
    const text = buildPriceShareText({ vegetable, entry })
    expect(text).toContain('टमाटर')
    expect(text).toContain('भिलाई')
    expect(text).toContain('डेमो/नमूना डेटा')
    expect(text).toContain('https://mandi-bhav-drab.vercel.app')
    expect(whatsappShareUrl(text)).toContain('https://wa.me/?text=')
  })

  it('builds decision share text and CSV with source labels', () => {
    const decision = buildDecisionShareText({
      vegetable,
      quantity: 10,
      originLabel: 'Kumhari',
      best: { mandi: 'Raipur', modalPrice: 2000, netPerQuintal: 1700, netRealization: 17000 },
    })
    expect(decision).toContain('रायपुर')
    expect(decision).toContain('Kumhari')
    const csv = buildPricesCsv({ quotes: [entry], vegetables: [vegetable] })
    expect(csv).toContain('सब्जी,मंडी,जिला')
    expect(csv).toContain('डेमो डेटा')
    expect(csv).toContain('1800')
  })

  it('marks submissions stale after six hours', () => {
    const now = Date.UTC(2026, 11, 9, 12)
    expect(submissionStaleLevel({ submittedAt: now - 60_000 }, now)).toBe('fresh')
    expect(submissionStaleLevel({ submittedAt: now - 7 * 60 * 60 * 1000 }, now)).toBe('stale')
    expect(submissionStaleLevel({ submittedAt: now - 25 * 60 * 60 * 1000 }, now)).toBe('veryStale')
  })
})
