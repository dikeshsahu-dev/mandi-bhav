import { useMemo, useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import {
  CG_TOTAL_APMC_MANDIS,
  cgDistrictNames,
  cgMandiCounts,
  searchCgMandis,
} from '../data/chhattisgarhMandis'
import { buildGoogleDirectionsUrl } from '../services/transport'
import { SearchIcon } from './Icons'
import Ltr from './Ltr'

export default function CgMandiDirectory({
  preferredPlace,
  existingMandis = [],
  onAddMandi,
  onShowGovPrices,
}) {
  const { t } = useLanguage()
  const [query, setQuery] = useState('')
  const [district, setDistrict] = useState('All')
  const [justAdded, setJustAdded] = useState(null)

  const counts = cgMandiCounts()
  const districts = cgDistrictNames()
  const results = useMemo(
    () => searchCgMandis({ query, district }),
    [query, district],
  )
  const existing = useMemo(
    () => new Set(existingMandis.map((name) => String(name).toLowerCase())),
    [existingMandis],
  )

  const handleAdd = (entry) => {
    if (!onAddMandi) return
    const added = onAddMandi({ name: entry.market, place: entry.district })
    if (added) setJustAdded(entry.market)
  }

  return (
    <section
      aria-label={t('cgDir.title')}
      className="bg-[#FFFFFF] border border-[#E4E7EC] rounded-[3px] p-3.5 sm:p-4 space-y-3"
    >
      <div>
        <span className="section-label block">{t('cgDir.section')}</span>
        <h3 className="font-serif text-xl font-bold text-[#0B3D2E] mt-1">{t('cgDir.title')}</h3>
        <p className="text-xs text-[#475467] mt-1 max-w-2xl">{t('cgDir.sub')}</p>
        <p className="font-mono text-xs font-semibold text-[#0B3D2E] mt-2 tabular-nums">
          <Ltr>
            {t('cgDir.count', { mandis: results.length, districts: counts.districts })}
          </Ltr>
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2">
        <div className="relative">
          <label htmlFor="cg-mandi-search" className="sr-only">
            {t('cgDir.searchLabel')}
          </label>
          <SearchIcon className="w-4 h-4 text-[#475467] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="cg-mandi-search"
            type="text"
            inputMode="search"
            role="searchbox"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('cgDir.searchPlaceholder')}
            className="w-full min-h-[52px] pl-9 pr-3 rounded-[4px] bg-[#F7F8F7] border border-[#E4E7EC] text-base sm:text-sm text-[#101828] placeholder:text-[#475467] focus:outline-none focus:border-[#0B3D2E] focus:bg-[#FFFFFF]"
          />
        </div>
        <div>
          <label htmlFor="cg-mandi-district" className="sr-only">
            {t('cgDir.allDistricts')}
          </label>
          <select
            id="cg-mandi-district"
            value={district}
            onChange={(event) => setDistrict(event.target.value)}
            className="w-full sm:w-auto min-h-[52px] px-3 rounded-[4px] bg-[#F7F8F7] border border-[#E4E7EC] text-base sm:text-sm font-medium text-[#101828] focus:outline-none focus:border-[#0B3D2E]"
          >
            <option value="All">{t('cgDir.allDistricts')}</option>
            {districts.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {results.length === 0 ? (
        <p className="text-sm text-[#475467] border border-dashed border-[#E4E7EC] rounded-[3px] px-3 py-4 text-center">
          {t('cgDir.noResults')}
        </p>
      ) : (
        <ul className="divide-y divide-[#E4E7EC] border border-[#E4E7EC] rounded-[3px] max-h-[520px] overflow-y-auto">
          {results.map((entry) => {
            const alreadyAdded =
              existing.has(entry.market.toLowerCase()) || justAdded === entry.market
            return (
              <li
                key={`${entry.district}-${entry.market}`}
                className="flex flex-col sm:flex-row sm:items-center gap-2 px-3 py-2.5 bg-[#FFFFFF]"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-[#101828]">{entry.market}</p>
                  <p className="text-xs text-[#475467]">{entry.district}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={buildGoogleDirectionsUrl({
                      origin: preferredPlace,
                      mandi: entry.market,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center min-h-[48px] px-3 rounded-[3px] border border-[#E4E7EC] bg-[#FFFFFF] text-xs font-semibold text-[#0B3D2E] hover:border-[#0B3D2E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D2E]"
                  >
                    {t('transport.directions')}
                  </a>
                  <button
                    type="button"
                    onClick={() => onShowGovPrices?.(entry)}
                    className="inline-flex items-center min-h-[48px] px-3 rounded-[3px] bg-[#0B3D2E] text-white text-xs font-semibold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D2E]"
                  >
                    {t('cgDir.govPrices')}
                  </button>
                  {onAddMandi ? (
                    <button
                      type="button"
                      disabled={alreadyAdded}
                      onClick={() => handleAdd(entry)}
                      className="inline-flex items-center min-h-[48px] px-3 rounded-[3px] border border-[#E4E7EC] bg-[#F7F8F7] text-xs font-semibold text-[#101828] disabled:opacity-60 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D2E]"
                    >
                      {alreadyAdded ? t('cgDir.added') : `+ ${t('cgDir.addMandi')}`}
                    </button>
                  ) : null}
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <p className="text-xs text-[#475467] leading-relaxed">
        {t('cgDir.sourceNote', { total: CG_TOTAL_APMC_MANDIS, listed: counts.mandis })}
      </p>
    </section>
  )
}
