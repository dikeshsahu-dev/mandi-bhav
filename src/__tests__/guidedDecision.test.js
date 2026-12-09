import { describe, expect, it } from 'vitest'
import { VEGETABLES, createInitialSeedData } from '../data/seedData'
import { buildRegisteredMandiOptions } from '../utils/mandiOptions'
import { parseSearchQuery } from '../utils/mandiSearch'
import { analyzeMandiLot } from '../utils/agentEngine'

describe('guided example searches', () => {
  const mandiOptions = buildRegisteredMandiOptions()

  it.each([
    ['Raipur Tamatar', 'Raipur', 'tamatar'],
    ['Bhilai Aaloo', 'Bhilai', 'aaloo'],
    ['Durg Pyaaz', 'Durg', 'pyaaz'],
  ])('resolves the example chip %s to a direct result', (query, mandi, vegetableId) => {
    const parsed = parseSearchQuery(query, { mandiOptions, vegetables: VEGETABLES })
    expect(parsed.mandi?.name).toBe(mandi)
    expect(parsed.vegetable?.id).toBe(vegetableId)
  })
})

describe('decision engine edge cases', () => {
  it('returns no winner instead of inventing a price when no quote exists', () => {
    const result = analyzeMandiLot({
      quotes: [],
      vegetableId: 'tamatar',
      lotQuintals: 10,
      originId: 'durg-farm',
    })
    expect(result).toBeNull()
  })

  it('keeps every deduction visible and arithmetically consistent', () => {
    const quotes = createInitialSeedData()
    const result = analyzeMandiLot({
      quotes,
      vegetableId: 'tamatar',
      lotQuintals: 20,
      originId: 'durg-farm',
    })
    for (const row of result.rows) {
      expect(row.totalDeductions).toBe(
        row.freightTotal + row.hamaliTotal + row.shulkTotal + row.commissionTotal + row.spoilageTotal,
      )
      expect(row.netRealization).toBe(row.grossValue - row.totalDeductions)
    }
    const nets = result.rows.map((row) => row.netRealization)
    expect(result.best.netRealization).toBe(Math.max(...nets))
  })
})
