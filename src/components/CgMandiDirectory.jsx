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
import { Combobox } from './MandiPicker'
import MissingMandiRequest from './MissingMandiRequest'
import Ltr from './Ltr'
import { districtName, mandiName, matchesMandiSearch } from '../utils/localizedNames'

export default function CgMandiDirectory({
  preferredPlace,
  existingMandis = [],
  onAddMandi,
  onShowGovPrices,
  role = 'farmer',
}) {
  const { t, language } = useLanguage()
  const [query, setQuery] = useState('')
  const [district, setDistrict] = useState('All')
  const [justAdded, setJustAdded] = useState(null)
  const [districtQuery, setDistrictQuery] = useState('')
  const [showMandiRequest, setShowMandiRequest] = useState(false)

  const counts = cgMandiCounts()
  const districts = cgDistrictNames()
  const districtOptions = useMemo(() => {
    const perDistrict = new Map()
    for (const entry of searchCgMandis({})) {
      perDistrict.set(entry.district, (perDistrict.get(entry.district) || 0) + 1)
    }
    const all = [
      { key: 'All', value: 'All', label: t('cgDir.allDistricts'), count: counts.mandis },
      ...districts.map((name) => ({
        key: name,
        value: name,
        label: districtName(name, language),
        count: perDistrict.get(name) || 0,
      })),
    ]
    const needle = districtQuery.trim().toLowerCase()
    if (!needle || needle === district.toLowerCase() || needle === districtName(district, language).toLowerCase()) return all
    return all.filter(
      (option) =>
        option.label.toLowerCase().includes(needle) ||
        matchesMandiSearch({ name: '', district: option.value }, districtQuery),
    )
  }, [districts, counts.mandis, districtQuery, district, t, language])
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
        <h3 className="font-serif text-xl font-bold text-[#0B2A4A] mt-1">{t('cgDir.title')}</h3>
        <p className="text-xs text-[#475467] mt-1 max-w-2xl">{t('cgDir.sub')}</p>
        <p className="font-mono text-xs font-semibold text-[#0B2A4A] mt-2 tabular-nums">
          <Ltr>
            {t('cgDir.count', { mandis: results.length, districts: counts.districts })}
          </Ltr>
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-start">
        <div className="relative">
          <label htmlFor="cg-mandi-search" className="block text-xs font-semibold text-[#101828] mb-1.5">
            2. {t('cgDir.searchLabel')}
          </label>
          <SearchIcon className="w-4 h-4 text-[#475467] absolute left-3 top-[calc(50%+12px)] -translate-y-1/2 pointer-events-none" />
          <input
            id="cg-mandi-search"
            type="text"
            inputMode="search"
            role="searchbox"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('cgDir.searchPlaceholder')}
            className="w-full min-h-[52px] pl-9 pr-3 rounded-[4px] bg-[#F0F9FF] border border-[#E4E7EC] text-base sm:text-sm text-[#101828] placeholder:text-[#475467] focus:outline-none focus:border-[#0B2A4A] focus:bg-[#FFFFFF]"
          />
        </div>
        <Combobox
          id="cg-mandi-district"
          label={`1. ${t('mandiPicker.districtLabel')}`}
          query={districtQuery}
          onQueryChange={setDistrictQuery}
          placeholder={district === 'All' ? t('cgDir.allDistricts') : districtName(district, language)}
          options={districtOptions}
          emptyText={t('mandiPicker.noResults')}
          onPick={(option) => {
            setDistrict(option.value)
            setDistrictQuery('')
          }}
          renderOption={(option) => (
            <>
              <span className="text-sm font-bold text-[#101828] truncate">{option.label}</span>
              <span className="shrink-0 font-mono text-xs font-semibold text-[#0B2A4A] tabular-nums">
                <Ltr>{t('mandiPicker.count', { count: option.count })}</Ltr>
              </span>
            </>
          )}
        />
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
                  <p className="text-sm font-bold text-[#101828]">{mandiName(entry.market, language, t)}</p>
                  <p className="text-xs text-[#475467]">{districtName(entry.district, language)}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={buildGoogleDirectionsUrl({
                      origin: preferredPlace,
                      mandi: entry.market,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center min-h-[48px] px-3 rounded-[3px] border border-[#E4E7EC] bg-[#FFFFFF] text-xs font-semibold text-[#0B2A4A] hover:border-[#0B2A4A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
                  >
                    {t('transport.directions')}
                  </a>
                  <button
                    type="button"
                    onClick={() => onShowGovPrices?.(entry)}
                    className="inline-flex items-center min-h-[48px] px-3 rounded-[3px] bg-[#0B2A4A] text-white text-xs font-semibold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
                  >
                    {t('cgDir.govPrices')}
                  </button>
                  {onAddMandi ? (
                    <button
                      type="button"
                      disabled={alreadyAdded}
                      onClick={() => handleAdd(entry)}
                      className="inline-flex items-center min-h-[48px] px-3 rounded-[3px] border border-[#E4E7EC] bg-[#F0F9FF] text-xs font-semibold text-[#101828] disabled:opacity-60 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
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

      <button
        type="button"
        onClick={() => setShowMandiRequest((value) => !value)}
        aria-expanded={showMandiRequest}
        className="w-full min-h-[52px] px-3 rounded-[3px] border border-dashed border-[#0B2A4A] bg-[#E0F2FE] text-sm font-bold text-[#0B2A4A] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
      >
        {t('mandiPicker.missing')}
      </button>
      {showMandiRequest ? (
        <MissingMandiRequest
          defaultRole={role === 'agent' ? 'agent' : role === 'visitor' ? 'visitor' : 'farmer'}
          idPrefix="cg-mandi-request"
        />
      ) : null}

      <p className="text-xs text-[#475467] leading-relaxed">
        {t('cgDir.sourceNote', { total: CG_TOTAL_APMC_MANDIS, listed: counts.mandis })}
      </p>
    </section>
  )
}
