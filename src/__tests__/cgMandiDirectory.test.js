import { describe, expect, it } from 'vitest'
import {
  CG_TOTAL_APMC_MANDIS,
  CHHATTISGARH_MANDIS,
  cgDistrictNames,
  cgMandiCounts,
  flattenCgMandis,
  searchCgMandis,
} from '../data/chhattisgarhMandis'

describe('Chhattisgarh mandi directory data', () => {
  it('flattens district groups into market entries', () => {
    const flat = flattenCgMandis()
    expect(flat).toContainEqual({ market: 'Kawardha', district: 'Kabirdham' })
    expect(flat).toContainEqual({ market: 'Raipur', district: 'Raipur' })
    expect(flat.every((entry) => entry.market && entry.district)).toBe(true)
  })

  it('counts listed mandis and districts, below the official 187 total', () => {
    const counts = cgMandiCounts()
    expect(counts.districts).toBe(CHHATTISGARH_MANDIS.length)
    expect(counts.mandis).toBe(flattenCgMandis().length)
    expect(counts.mandis).toBeGreaterThan(90)
    expect(counts.mandis).toBeLessThan(CG_TOTAL_APMC_MANDIS)
    expect(CG_TOTAL_APMC_MANDIS).toBe(187)
  })

  it('has no duplicate market names within a district', () => {
    for (const { markets } of CHHATTISGARH_MANDIS) {
      expect(new Set(markets.map((m) => m.toLowerCase())).size).toBe(markets.length)
    }
  })

  it('searches by mandi name and by district name', () => {
    expect(searchCgMandis({ query: 'kawardha' })).toEqual([
      { market: 'Kawardha', district: 'Kabirdham' },
    ])
    const kanker = searchCgMandis({ query: 'kanker' })
    expect(kanker.length).toBeGreaterThan(1)
    expect(kanker.every((entry) => entry.district === 'Kanker' || entry.market === 'Kanker')).toBe(true)
  })

  it('filters by district and combines with query', () => {
    const raipur = searchCgMandis({ district: 'Raipur' })
    expect(raipur.map((entry) => entry.market)).toContain('Abhanpur')
    expect(raipur.every((entry) => entry.district === 'Raipur')).toBe(true)
    expect(searchCgMandis({ query: 'arang', district: 'Raipur' })).toEqual([
      { market: 'Arang', district: 'Raipur' },
    ])
    expect(searchCgMandis({ query: 'arang', district: 'Durg' })).toEqual([])
  })

  it('returns everything for empty search and All districts', () => {
    expect(searchCgMandis()).toHaveLength(cgMandiCounts().mandis)
    expect(searchCgMandis({ query: '  ', district: 'All' })).toHaveLength(cgMandiCounts().mandis)
    expect(cgDistrictNames()).toContain('Khairagarh Chhuikhadan Gandai')
  })
})

describe('Chhattisgarh mandi directory collapsed by default', () => {
  it('shows only the dropdown button, not the location list', async () => {
    const { createElement } = await import('react')
    const { renderToString } = await import('react-dom/server')
    const { LanguageProvider } = await import('../i18n/LanguageContext')
    const { default: CgMandiDirectory } = await import('../components/CgMandiDirectory')
    const html = renderToString(
      createElement(LanguageProvider, null, createElement(CgMandiDirectory, {})),
    )
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain('aria-controls="cg-mandi-directory-panel"')
    expect(html.replace(/<!-- -->/g, '')).toContain(`(${cgMandiCounts().mandis})`)
    expect(html).not.toContain('cg-mandi-search')
    expect(html).not.toContain('cg-mandi-district')
  })
})
