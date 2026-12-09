import { describe, expect, it, vi } from 'vitest'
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
import {
  buildGovApiUrl,
  fetchGovPrices,
  filterTargetMarkets,
  normalizeGovRecord,
} from '../services/govData'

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
    expect(text).toContain('Bhilai')
    expect(text).toContain('Demo/sample data')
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
    expect(decision).toContain('Raipur')
    expect(decision).toContain('Kumhari')
    const csv = buildPricesCsv({ quotes: [entry], vegetables: [vegetable] })
    expect(csv).toContain('Vegetable,Vegetable English,Mandi')
    expect(csv).toContain('Demo sample')
    expect(csv).toContain('1800')
  })

  it('marks submissions stale after six hours', () => {
    const now = Date.UTC(2026, 11, 9, 12)
    expect(submissionStaleLevel({ submittedAt: now - 60_000 }, now)).toBe('fresh')
    expect(submissionStaleLevel({ submittedAt: now - 7 * 60 * 60 * 1000 }, now)).toBe('stale')
    expect(submissionStaleLevel({ submittedAt: now - 25 * 60 * 60 * 1000 }, now)).toBe('veryStale')
  })
})

describe('government data integration', () => {
  const record = {
    state: 'Chhattisgarh',
    district: 'Durg',
    market: 'Bhilai',
    commodity: 'Tomato',
    variety: 'Desi',
    arrival_date: '09/12/2026',
    min_price: '1500',
    max_price: '2100',
    modal_price: '1800',
  }

  it('normalizes AGMARKNET records with government source labelling', () => {
    const normalized = normalizeGovRecord(record)
    expect(normalized).toMatchObject({
      vegetableId: 'tomato',
      vegetableLabel: 'Tomato',
      mandi: 'Bhilai',
      minPrice: 1500,
      modalPrice: 1800,
      maxPrice: 2100,
      arrivalDate: '2026-12-09',
      source: 'govt',
      sourceLabel: 'AGMARKNET / data.gov.in',
      isDemo: false,
    })
    expect(filterTargetMarkets([normalized, { market: 'Indore' }])).toEqual([normalized])
    // Bilaspur is a seeded Chhattisgarh mandi, so it passes the cross-check filter.
    expect(filterTargetMarkets([{ market: 'Bilaspur' }])).toHaveLength(1)
  })

  it('rejects malformed price records instead of fabricating data', () => {
    expect(normalizeGovRecord({ ...record, modal_price: '0' })).toBeNull()
    expect(normalizeGovRecord({ ...record, min_price: '2200' })).toBeNull()
  })

  it('builds the data.gov.in URL with state and optional filters', () => {
    const url = buildGovApiUrl({
      apiKey: 'test-key',
      state: 'Chhattisgarh',
      district: 'Durg',
      market: 'Bhilai',
      commodity: 'Tomato',
    })
    expect(url).toContain('api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070')
    expect(url).toContain('filters%5Bstate%5D=Chhattisgarh')
    expect(url).toContain('filters%5Bmarket%5D=Bhilai')
  })

  it('returns clear no-key, invalid-key, network and empty states', async () => {
    await expect(fetchGovPrices({ apiKey: '' })).resolves.toMatchObject({ status: 'no-key' })
    await expect(
      fetchGovPrices({
        apiKey: 'bad',
        fetchImpl: vi.fn(async () => ({ ok: false, status: 403 })),
      }),
    ).resolves.toMatchObject({ status: 'invalid-key' })
    await expect(
      fetchGovPrices({
        apiKey: 'key',
        fetchImpl: vi.fn(async () => {
          throw new Error('offline')
        }),
      }),
    ).resolves.toMatchObject({ status: 'network-error' })
    await expect(
      fetchGovPrices({
        apiKey: 'key',
        fetchImpl: vi.fn(async () => ({
          ok: true,
          status: 200,
          json: async () => ({ records: [] }),
        })),
      }),
    ).resolves.toMatchObject({ status: 'empty' })
  })

  it('fetches and normalizes records with a mocked response', async () => {
    const result = await fetchGovPrices({
      apiKey: 'key',
      fetchImpl: vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => ({ total: 1, records: [record] }),
      })),
    })
    expect(result.status).toBe('ok')
    expect(result.records[0].source).toBe('govt')
  })
})
