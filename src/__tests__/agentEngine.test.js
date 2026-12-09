import { describe, expect, it } from 'vitest'
import { createInitialSeedData } from '../data/seedData'
import { analyzeMandiLot } from '../utils/agentEngine'

describe('analyzeMandiLot net realization', () => {
  it('picks the mandi with the highest net realization on seed data', () => {
    const quotes = createInitialSeedData()
    const result = analyzeMandiLot({
      quotes,
      vegetableId: 'tamatar',
      lotQuintals: 25,
      originId: 'durg-farm',
    })

    expect(result).not.toBeNull()
    // Seed tamatar modal: Bhilai 2800, Raipur 3000, Durg 2500 per quintal.
    // From the Durg-Bhilai collection point, Raipur still wins after freight,
    // 2% commission and spoilage risk.
    expect(result.best.mandi).toBe('Raipur')
    expect(result.best.netPerQuintal).toBe(2708)
    expect(result.rows).toHaveLength(17)
    expect(result.rows[0].isBest).toBe(true)
    expect(result.rows[0].netRealization).toBeGreaterThan(result.rows[1].netRealization)
    expect(result.rows[1].netRealization).toBeGreaterThan(result.rows[2].netRealization)
    expect(result.profitGain).toBe(
      result.best.netRealization - result.baseline.netRealization,
    )
    expect(Math.abs(result.best.netRealization - result.best.netPerQuintal * 25)).toBeLessThanOrEqual(25)
  })

  it('lets freight flip the winner when modal prices are close', () => {
    const base = {
      vegetableId: 'aaloo',
      date: '2026-12-09',
      updatedAt: Date.now(),
      agentName: 'Test Agent',
      isVerified: true,
      verifiedIdLabel: 'DEMO',
      isDemo: true,
    }
    const quotes = [
      { ...base, id: 'aaloo-Durg', mandi: 'Durg', minPrice: 1900, maxPrice: 2100, history7d: [2000, 2000, 2000, 2000, 2000, 2000, 2000] },
      { ...base, id: 'aaloo-Bhilai', mandi: 'Bhilai', minPrice: 1950, maxPrice: 2150, history7d: [2050, 2050, 2050, 2050, 2050, 2050, 2050] },
      { ...base, id: 'aaloo-Raipur', mandi: 'Raipur', minPrice: 2000, maxPrice: 2200, history7d: [2100, 2100, 2100, 2100, 2100, 2100, 2100] },
    ]

    const result = analyzeMandiLot({
      quotes,
      vegetableId: 'aaloo',
      lotQuintals: 50,
      originId: 'durg-farm',
    })

    // Raipur has the highest modal price but the longest haul from Durg,
    // so Bhilai gives the best net realization per quintal.
    expect(result.best.mandi).toBe('Bhilai')
    expect(result.best.netPerQuintal).toBeGreaterThan(result.baseline.netPerQuintal)
  })
})
