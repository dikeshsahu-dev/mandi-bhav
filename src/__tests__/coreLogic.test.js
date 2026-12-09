import { describe, expect, it } from 'vitest'
import { AGENTS } from '../data/agents'
import { VEGETABLES, createInitialSeedData } from '../data/seedData'
import { filterAgents } from '../utils/agentDirectory'
import { analyzeMandiLot, getSpoilageRisk } from '../utils/agentEngine'
import {
  formatChangePct,
  formatDisplayDate,
  formatINR,
  formatIstDateDMY,
  formatIstTime,
  formatSignedINR,
  getChangePercent,
} from '../utils/format'
import { buildSabjiIndex, getIstMarketStatus } from '../utils/marketIndex'
import { getStaleLevel, validatePriceSubmission } from '../utils/priceTrust'
import { tabsForRole } from '../utils/roles'
import { sanitizeAgentProfile, sanitizeQuotes } from '../utils/storage'

const HOUR = 60 * 60 * 1000

describe('price submission validation', () => {
  const valid = {
    agentName: 'Rajesh Verma',
    minPrice: 2400,
    modalPrice: 2800,
    maxPrice: 3200,
    date: '2026-12-09',
    todayISO: '2026-12-09',
    currentModal: 2800,
  }

  it('accepts a sane submission', () => {
    const result = validatePriceSubmission(valid)
    expect(result.ok).toBe(true)
    expect(result.values.modalPrice).toBe(2800)
  })

  it('blocks modal outside min-max range', () => {
    const result = validatePriceSubmission({ ...valid, modalPrice: 4000 })
    expect(result.ok).toBe(false)
    expect(result.errorCode).toBe('modalRange')
  })

  it('blocks future dates', () => {
    const result = validatePriceSubmission({ ...valid, date: '2026-12-10' })
    expect(result.ok).toBe(false)
    expect(result.errorCode).toBe('futureDate')
  })

  it('blocks an abnormal price such as 50000 instead of 5000', () => {
    const result = validatePriceSubmission({
      ...valid,
      minPrice: 45000,
      modalPrice: 50000,
      maxPrice: 50000,
      currentModal: 5000,
    })
    expect(result.ok).toBe(false)
    expect(result.errorCode).toBe('abnormal')
    expect(result.currentModal).toBe(5000)
    expect(result.deviationPct).toBeGreaterThan(60)
  })

  it('allows a genuine move within 60 percent', () => {
    const result = validatePriceSubmission({
      ...valid,
      minPrice: 4000,
      modalPrice: 4400,
      maxPrice: 4800,
      currentModal: 2800,
    })
    expect(result.ok).toBe(true)
  })
})

describe('stale quote thresholds', () => {
  const now = new Date('2026-12-09T15:00:00+05:30').getTime()

  it('is fresh up to 6 hours', () => {
    expect(getStaleLevel(now - 5 * HOUR, now)).toBe('fresh')
    expect(getStaleLevel(now - 6 * HOUR, now)).toBe('fresh')
  })

  it('is stale after 6 hours and very stale after 24 hours', () => {
    expect(getStaleLevel(now - 7 * HOUR, now)).toBe('stale')
    expect(getStaleLevel(now - 24 * HOUR, now)).toBe('stale')
    expect(getStaleLevel(now - 25 * HOUR, now)).toBe('veryStale')
  })
})

describe('storage sanitization', () => {
  it('rejects malformed quotes and repairs a bad modal price', () => {
    const cleaned = sanitizeQuotes([
      null,
      'junk',
      { vegetableId: 'unknown-veg', mandi: 'Bhilai', minPrice: 100, maxPrice: 200 },
      { vegetableId: 'tamatar', mandi: 'Nowhere', minPrice: 100, maxPrice: 200 },
      {
        vegetableId: 'tamatar',
        mandi: 'Bhilai',
        minPrice: 2400,
        maxPrice: 3200,
        modalPrice: 99999,
        agentName: '  Test Agent  ',
        isVerified: 'yes',
        history7d: 'bad',
        date: 'not-a-date',
        updatedAt: 'bad',
      },
      {
        vegetableId: 'tamatar',
        mandi: 'Bhilai',
        minPrice: 100,
        maxPrice: 200,
        agentName: 'Duplicate',
      },
    ])
    expect(cleaned).toHaveLength(1)
    expect(cleaned[0].modalPrice).toBe(2800)
    expect(cleaned[0].agentName).toBe('Test Agent')
    expect(cleaned[0].isVerified).toBe(false)
    expect(cleaned[0].history7d).toHaveLength(7)
  })

  it('returns an empty list for non-array storage values', () => {
    expect(sanitizeQuotes(null)).toEqual([])
    expect(sanitizeQuotes({ quotes: [] })).toEqual([])
    expect(sanitizeQuotes('[]')).toEqual([])
  })

  it('rejects malformed agent profiles', () => {
    expect(sanitizeAgentProfile(null)).toBeNull()
    expect(sanitizeAgentProfile({ isVerified: false, agentName: 'Rajesh', mandi: 'Bhilai', maskedId: 'XXXX' })).toBeNull()
    expect(sanitizeAgentProfile({ isVerified: true, agentName: 'R', mandi: 'Bhilai', maskedId: 'XXXX' })).toBeNull()
    const ok = sanitizeAgentProfile({
      isVerified: true,
      agentName: 'Rajesh Verma',
      mandi: 'Bhilai',
      maskedId: 'Aadhaar XXXX-1234',
      idType: 'aadhaar',
    })
    expect(ok.agentName).toBe('Rajesh Verma')
  })
})

describe('directory filtering', () => {
  it('searches by place and specialization', () => {
    expect(filterAgents(AGENTS, 'bhilai', 'All').length).toBeGreaterThan(0)
    const gobhi = filterAgents(AGENTS, 'gobhi', 'All')
    expect(gobhi.every((a) => a.specialization.toLowerCase().includes('gobhi'))).toBe(true)
  })

  it('combines mandi filter with search', () => {
    const raipur = filterAgents(AGENTS, '', 'Raipur')
    expect(raipur.length).toBeGreaterThan(0)
    expect(raipur.every((a) => a.mandi === 'Raipur')).toBe(true)
    expect(filterAgents(AGENTS, 'zzz-no-match', 'All')).toEqual([])
  })
})

describe('format helpers', () => {
  it('formats INR with Indian grouping and signs', () => {
    expect(formatINR(125000)).toBe('₹1,25,000')
    expect(formatINR(-500)).toBe('-₹500')
    expect(formatINR('bad')).toBe('₹0')
    expect(formatSignedINR(2500)).toBe('+₹2,500')
    expect(formatSignedINR(0)).toBe('₹0')
  })

  it('formats percent and dates', () => {
    expect(formatChangePct(3.26)).toBe('+3.3%')
    expect(formatChangePct(-2)).toBe('-2.0%')
    expect(formatChangePct(0)).toBe('0.0%')
    expect(formatDisplayDate('2026-12-09')).toBe('09/12/2026')
  })

  it('uses stored modal price for change percent', () => {
    const entry = { minPrice: 2000, maxPrice: 4000, modalPrice: 3300, history7d: [3000, 3000] }
    expect(getChangePercent(entry)).toBe(10)
  })
})

describe('spoilage risk', () => {
  const veg = (id) => VEGETABLES.find((v) => v.id === id)

  it('rates palak and mirchi higher than aaloo and pyaaz', () => {
    expect(getSpoilageRisk(veg('palak'), 60).spoilagePct).toBeGreaterThan(
      getSpoilageRisk(veg('aaloo'), 60).spoilagePct,
    )
    expect(getSpoilageRisk(veg('mirchi'), 60).spoilagePct).toBeGreaterThan(
      getSpoilageRisk(veg('pyaaz'), 60).spoilagePct,
    )
    expect(getSpoilageRisk(veg('palak'), 75).level).toBe('high')
    expect(getSpoilageRisk(veg('pyaaz'), 10).level).toBe('low')
  })

  it('increases with distance and is deducted from net', () => {
    expect(getSpoilageRisk(veg('tamatar'), 75).spoilagePct).toBeGreaterThan(
      getSpoilageRisk(veg('tamatar'), 10).spoilagePct,
    )
    const result = analyzeMandiLot({
      quotes: createInitialSeedData(),
      vegetableId: 'palak',
      lotQuintals: 25,
      originId: 'durg-farm',
    })
    for (const row of result.rows) {
      expect(row.spoilageTotal).toBeGreaterThan(0)
      expect(row.commissionTotal).toBeGreaterThan(0)
      expect(row.grossValue - row.totalDeductions).toBe(row.netRealization)
    }
  })
})

describe('what-if analysis and confidence', () => {
  it('flips the winner when a mandi price is adjusted enough', () => {
    const quotes = createInitialSeedData()
    const base = analyzeMandiLot({
      quotes,
      vegetableId: 'tamatar',
      lotQuintals: 25,
      originId: 'durg-farm',
    })
    expect(base.best.mandi).toBe('Raipur')

    const adjusted = analyzeMandiLot({
      quotes,
      vegetableId: 'tamatar',
      lotQuintals: 25,
      originId: 'durg-farm',
      priceAdjustments: { Durg: 500 },
    })
    expect(adjusted.best.mandi).toBe('Durg')
    expect(adjusted.rows.find((r) => r.mandi === 'Durg').priceAdjustment).toBe(500)
  })

  it('clamps adjustments to plus or minus 500', () => {
    const result = analyzeMandiLot({
      quotes: createInitialSeedData(),
      vegetableId: 'tamatar',
      lotQuintals: 25,
      originId: 'durg-farm',
      priceAdjustments: { Durg: 5000 },
    })
    expect(result.rows.find((r) => r.mandi === 'Durg').priceAdjustment).toBe(500)
  })

  it('produces a bounded confidence score', () => {
    const result = analyzeMandiLot({
      quotes: createInitialSeedData(),
      vegetableId: 'tamatar',
      lotQuintals: 25,
      originId: 'durg-farm',
    })
    expect(result.confidence.score).toBeGreaterThanOrEqual(35)
    expect(result.confidence.score).toBeLessThanOrEqual(98)
    expect(result.confidence.verified).toBe(true)
  })
})

describe('role tab sets', () => {
  it('visitor never sees directory or agent desk', () => {
    expect(tabsForRole('visitor')).toEqual(['board', 'compare'])
    expect(tabsForRole('visitor')).not.toContain('directory')
    expect(tabsForRole('visitor')).not.toContain('terminal')
  })

  it('agent sees only posting and verification', () => {
    expect(tabsForRole('agent')).toEqual(['post', 'verify'])
    expect(tabsForRole('farmer')).toContain('terminal')
  })
})

describe('sabji index and market status', () => {
  it('builds an index with gainers and losers from seed data', () => {
    const index = buildSabjiIndex(createInitialSeedData())
    expect(index.value).toBeGreaterThan(0)
    expect(index.history).toHaveLength(7)
    expect(index.gainers.length).toBeLessThanOrEqual(2)
    expect(index.losers.length).toBeLessThanOrEqual(2)
    for (const gainer of index.gainers) expect(gainer.changePct).toBeGreaterThan(0)
    for (const loser of index.losers) expect(loser.changePct).toBeLessThan(0)
  })

  it('reports open inside demo hours and closed outside, in IST', () => {
    const morningIst = new Date('2026-12-09T08:00:00+05:30')
    const eveningIst = new Date('2026-12-09T18:00:00+05:30')
    expect(getIstMarketStatus(morningIst).isOpen).toBe(true)
    expect(getIstMarketStatus(morningIst).timeLabel).toBe('08:00')
    expect(getIstMarketStatus(eveningIst).isOpen).toBe(false)
    expect(getIstMarketStatus(morningIst).timeLabelWithSeconds).toBe('08:00:00')
  })

  it('formats live IST clock and date regardless of device timezone', () => {
    const instant = new Date('2026-12-09T15:31:05+05:30')
    expect(formatIstTime(instant)).toBe('15:31:05')
    expect(formatIstTime(instant, { seconds: false })).toBe('15:31')
    expect(formatIstDateDMY(instant)).toBe('09/12/2026')
  })
})

import {
  sanitizeAvailabilityRequests,
  unreadCount,
} from '../utils/availability'
import {
  sanitizeCustomMandis,
  sanitizeCustomVegetables,
  vegetableCodeFromEnglish,
} from '../utils/customCatalog'
import {
  convertFromPerQuintal,
  convertToPerQuintal,
  isValidKgPerUnit,
  resolveKgPerUnit,
} from '../utils/units'

describe('unit conversion', () => {
  it('converts per-kg price to per-quintal', () => {
    expect(convertToPerQuintal(45, 1)).toBe(4500)
    expect(convertFromPerQuintal(4500, 1)).toBe(45)
  })

  it('converts panni 15 kg and 12 kg prices', () => {
    expect(convertToPerQuintal(600, 15)).toBe(4000)
    expect(convertToPerQuintal(600, 12)).toBe(5000)
  })

  it('converts dozen price using entered kg per dozen', () => {
    expect(resolveKgPerUnit('dozen', 5)).toBe(5)
    expect(convertToPerQuintal(250, resolveKgPerUnit('dozen', 5))).toBe(5000)
    expect(resolveKgPerUnit('dozen', '')).toBe(5)
  })

  it('validates custom kg per unit', () => {
    expect(isValidKgPerUnit('custom', 10)).toBe(true)
    expect(isValidKgPerUnit('custom', 0)).toBe(false)
    expect(isValidKgPerUnit('custom', 5000)).toBe(false)
    expect(isValidKgPerUnit('quintal', '')).toBe(true)
  })
})

describe('custom mandis and vegetables', () => {
  it('accepts a new mandi and rejects duplicates and built-ins', () => {
    const cleaned = sanitizeCustomMandis([
      { name: 'Kumhari', place: 'Kumhari' },
      { name: 'kumhari', place: 'Again' },
      { name: 'Bhilai', place: 'Built in' },
      { name: 'X', place: 'Too short' },
    ])
    expect(cleaned).toHaveLength(1)
    expect(cleaned[0].name).toBe('Kumhari')
  })

  it('accepts a new vegetable with generated code and rejects duplicates', () => {
    const cleaned = sanitizeCustomVegetables([
      { hindi: 'कद्दू', english: 'Pumpkin' },
      { hindi: 'कद्दू', english: 'Pumpkin' },
      { hindi: 'टमाटर', english: 'Tomato' },
    ])
    expect(cleaned).toHaveLength(1)
    expect(cleaned[0].code).toBe('PUM')
    expect(cleaned[0].id).toBe('pumpkin')
  })

  it('generates unique codes', () => {
    expect(vegetableCodeFromEnglish('Pumpkin', [])).toBe('PUM')
    expect(vegetableCodeFromEnglish('Pumpkin', ['PUM'])).toBe('PUM2')
  })
})

describe('farmer availability requests', () => {
  it('sanitizes, sorts newest first and counts unread', () => {
    const cleaned = sanitizeAvailabilityRequests([
      null,
      { vegetableHindi: 'कद्दू', quantity: 10, unit: 'quintal', place: 'Utai', createdAt: 1000, seen: true },
      { vegetableHindi: 'लौकी', quantity: 5, unit: 'panni15', place: 'Patan', createdAt: 2000 },
      { vegetableHindi: '', quantity: 5, place: 'Nowhere' },
      { vegetableHindi: 'पालक', quantity: 0, place: 'Arang' },
    ])
    expect(cleaned).toHaveLength(2)
    expect(cleaned[0].vegetableHindi).toBe('लौकी')
    expect(unreadCount(cleaned)).toBe(1)
  })

  it('returns empty for malformed storage', () => {
    expect(sanitizeAvailabilityRequests(null)).toEqual([])
    expect(sanitizeAvailabilityRequests('junk')).toEqual([])
    expect(unreadCount([])).toBe(0)
  })
})
