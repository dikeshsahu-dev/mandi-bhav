import { describe, expect, it } from 'vitest'
import { buildSabjiIndex } from '../utils/marketIndex'
import { VEGETABLES } from '../data/seedData'

function quote(vegIndex, mandi, modal, yesterday) {
  return {
    id: `${mandi}-${vegIndex}`,
    vegetableId: VEGETABLES[vegIndex].id,
    mandi,
    minPrice: modal - 100,
    maxPrice: modal + 100,
    modalPrice: modal,
    history7d: [yesterday, yesterday, yesterday, yesterday, yesterday, yesterday, modal],
    updatedAt: 1000 + vegIndex,
  }
}

describe('sabji index per mandi', () => {
  const quotes = [
    quote(0, 'Raipur', 1100, 1000), // +10%
    quote(1, 'Raipur', 900, 1000), // -10%
    quote(2, 'Raipur', 1200, 1000), // +20%
    quote(0, 'Durg', 500, 1000), // -50%, other mandi
    quote(1, 'Durg', 500, 1000),
  ]

  it('shows overall growth for the selected mandi only', () => {
    const index = buildSabjiIndex(quotes, 'Raipur')
    expect(index.mandi).toBe('Raipur')
    expect(index.vegetableCount).toBe(3)
    expect(index.changePct).toBe(6.7) // average of +10, -10, +20
    expect(index.gainersCount).toBe(2)
    expect(index.losersCount).toBe(1)
    expect(index.history).toHaveLength(7)
  })

  it('all mandis view covers every quote', () => {
    const index = buildSabjiIndex(quotes, 'All')
    expect(index.vegetableCount).toBe(3) // latest per vegetable
    expect(index.gainersCount + index.losersCount).toBeLessThanOrEqual(3)
  })

  it('unknown mandi returns neutral index with zero counts', () => {
    const index = buildSabjiIndex(quotes, 'Jagdalpur')
    expect(index.changePct).toBe(0)
    expect(index.gainersCount).toBe(0)
    expect(index.losersCount).toBe(0)
    expect(index.vegetableCount).toBe(0)
  })
})

describe('sabji index points', () => {
  it('points follow yesterday price level and overall growth', () => {
    const quotes = [
      quote(0, 'Raipur', 1100, 1000),
      quote(1, 'Raipur', 900, 1000),
      quote(2, 'Raipur', 1200, 1000),
    ]
    const index = buildSabjiIndex(quotes, 'Raipur')
    expect(index.previousPoints).toBe(333) // avg yesterday 1000 vs reference 3000
    expect(index.indexPoints).toBe(355) // 333 * 1.067
    expect(index.pointsChange).toBe(22)
    expect(index.value).toBe(index.indexPoints)
    expect(index.history[index.history.length - 1]).toBe(index.indexPoints)
    expect(index.topGainer.vegetable.id).toBe(VEGETABLES[2].id)
    expect(index.topGainer.changePct).toBe(20)
    expect(index.topLoser.vegetable.id).toBe(VEGETABLES[1].id)
    expect(index.topLoser.changePct).toBe(-10)
  })

  it('costlier mandi sits above 1000 points, reference level at 1000', () => {
    const reference = buildSabjiIndex([quote(0, 'Raipur', 3000, 3000)], 'Raipur')
    expect(reference.indexPoints).toBe(1000)
    expect(reference.pointsChange).toBe(0)
    expect(reference.topGainer).toBeNull()
    expect(reference.topLoser).toBeNull()
    const costlier = buildSabjiIndex([quote(0, 'Raipur', 3600, 3600)], 'Raipur')
    expect(costlier.indexPoints).toBe(1200)
  })

  it('unknown mandi returns neutral points and no top movers', () => {
    const index = buildSabjiIndex([], 'Jagdalpur')
    expect(index.indexPoints).toBe(1000)
    expect(index.pointsChange).toBe(0)
    expect(index.topGainer).toBeNull()
    expect(index.topLoser).toBeNull()
  })
})
