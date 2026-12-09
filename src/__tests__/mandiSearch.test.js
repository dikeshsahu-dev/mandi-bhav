import { describe, expect, it } from 'vitest'
import { VEGETABLES } from '../data/seedData'
import { buildRegisteredMandiOptions } from '../utils/mandiOptions'
import {
  getSearchSuggestions,
  loadRecentSearches,
  parseSearchQuery,
  saveRecentSearch,
} from '../utils/mandiSearch'

const mandiOptions = buildRegisteredMandiOptions()
const ctx = { mandiOptions, vegetables: VEGETABLES }

describe('mandi search parsing', () => {
  it('parses mandi only', () => {
    const result = parseSearchQuery('Raipur', ctx)
    expect(result.mandi?.name).toBe('Raipur')
    expect(result.vegetable).toBeNull()
  })

  it('parses vegetable only in any language', () => {
    expect(parseSearchQuery('Tamatar', ctx).vegetable?.id).toBe('tamatar')
    expect(parseSearchQuery('टमाटर', ctx).vegetable?.id).toBe('tamatar')
    expect(parseSearchQuery('Tomato', ctx).vegetable?.id).toBe('tamatar')
  })

  it('parses mandi + vegetable together in either order', () => {
    const a = parseSearchQuery('Raipur Tamatar', ctx)
    expect(a.mandi?.name).toBe('Raipur')
    expect(a.vegetable?.id).toBe('tamatar')
    const b = parseSearchQuery('टमाटर रायपुर', ctx)
    expect(b.mandi?.name).toBe('Raipur')
    expect(b.vegetable?.id).toBe('tamatar')
  })

  it('suggests mandis by district and vegetables by alias', () => {
    const byDistrict = getSearchSuggestions('Kabirdham', ctx)
    expect(byDistrict.mandis.some((m) => m.name === 'Kawardha')).toBe(true)
    const byAlias = getSearchSuggestions('pyaz', ctx)
    expect(byAlias.vegetables.some((v) => v.id === 'pyaaz')).toBe(true)
    const partial = getSearchSuggestions('rai', ctx)
    expect(partial.mandis.some((m) => m.name === 'Raipur')).toBe(true)
  })

  it('keeps recent searches, newest first, capped', () => {
    const store = new Map()
    const storage = {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, v),
    }
    saveRecentSearch('Raipur', storage)
    saveRecentSearch('Tamatar', storage)
    saveRecentSearch('Raipur', storage)
    expect(loadRecentSearches(storage)).toEqual(['Raipur', 'Tamatar'])
  })
})
