import { useMemo, useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import {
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
  const [open, setOpen] = useState(false)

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
      className="bg-[#FFFFFF] border border-[#DDDDDD] rounded-lg overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="cg-mandi-directory-panel"
        className="w-full min-h-[52px] px-3.5 sm:px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer bg-[#FFFFFF] hover:bg-[#EAF6FD] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#147CBD]"
      >
        <span className="min-w-0">
          <span className="block font-serif text-base sm:text-lg font-bold text-[#1A1A1A] truncate">
            {t('cgDir.title')} <Ltr>({counts.mandis})</Ltr>
          </span>
          <span className="block text-xs text-[#595959] truncate">{t('cgDir.sub')}</span>
        </span>
        <span
          aria-hidden="true"
          className={`shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#5B9CC4] bg-[#EAF6FD] text-[#0B5F94] text-base font-bold transition-transform ${open ? 'rotate-180' : ''}`}
        >
          ▾
        </span>
      </button>

      {open ? (
      <div id="cg-mandi-directory-panel" className="p-3.5 sm:p-4 pt-0 sm:pt-0 space-y-3">
      <p className="font-mono text-xs font-semibold text-[#1A1A1A] tabular-nums">
        <Ltr>
          {t('cgDir.count', { mandis: results.length, districts: counts.districts })}
        </Ltr>
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-start">
        <div className="relative">
          <label htmlFor="cg-mandi-search" className="block text-xs font-semibold text-[#1A1A1A] mb-1.5">
            2. {t('cgDir.searchLabel')}
          </label>
          <SearchIcon className="w-4 h-4 text-[#595959] absolute left-3 top-[calc(50%+12px)] -translate-y-1/2 pointer-events-none" />
          <input
            id="cg-mandi-search"
            type="text"
            inputMode="search"
            role="searchbox"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('cgDir.searchPlaceholder')}
            className="w-full min-h-[52px] pl-9 pr-3 rounded-full bg-[#EAF6FD] border border-[#DDDDDD] text-base sm:text-sm text-[#1A1A1A] placeholder:text-[#595959] focus:outline-none focus:border-[#147CBD] focus:bg-[#FFFFFF]"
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
              <span className="text-sm font-bold text-[#1A1A1A] truncate">{option.label}</span>
              <span className="shrink-0 font-mono text-xs font-semibold text-[#1A1A1A] tabular-nums">
                <Ltr>{t('mandiPicker.count', { count: option.count })}</Ltr>
              </span>
            </>
          )}
        />
      </div>

      {results.length === 0 ? (
        <p className="text-sm text-[#595959] border border-dashed border-[#DDDDDD] rounded-lg px-3 py-4 text-center">
          {t('cgDir.noResults')}
        </p>
      ) : (
        <ul className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-2 max-h-[560px] overflow-y-auto pe-1">
          {results.map((entry) => {
            const alreadyAdded =
              existing.has(entry.market.toLowerCase()) || justAdded === entry.market
            return (
              <li
                key={`${entry.district}-${entry.market}`}
                className="flex flex-col gap-2.5 px-3 py-3 bg-[#FFFFFF] border border-[#DDDDDD] rounded-lg min-w-0 overflow-hidden"
              >
                <div className="w-full min-w-0">
                  <p className="text-sm font-bold text-[#1A1A1A] break-words">{mandiName(entry.market, language, t)}</p>
                  <p className="text-xs text-[#595959]">{districtName(entry.district, language)}</p>
                </div>
                <div className="flex flex-wrap gap-2 w-full min-w-0">
                  <a
                    href={buildGoogleDirectionsUrl({
                      origin: preferredPlace,
                      mandi: entry.market,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 min-w-[132px] items-center justify-center text-center whitespace-normal min-h-[48px] px-3 py-2 rounded-full border border-[#DDDDDD] bg-[#FFFFFF] text-xs font-semibold text-[#1A1A1A] hover:border-[#147CBD] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
                  >
                    {t('transport.directions')}
                  </a>
                  <button
                    type="button"
                    onClick={() => onShowGovPrices?.(entry)}
                    className="inline-flex flex-1 min-w-[132px] items-center justify-center text-center whitespace-normal min-h-[48px] px-3 py-2 rounded-full bg-[#147CBD] hover:bg-[#0B5F94] text-white border border-[#5B9CC4] text-xs font-semibold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
                  >
                    {t('cgDir.govPrices')}
                  </button>
                  {onAddMandi ? (
                    <button
                      type="button"
                      disabled={alreadyAdded}
                      onClick={() => handleAdd(entry)}
                      className="inline-flex flex-1 min-w-[132px] items-center justify-center text-center whitespace-normal min-h-[48px] px-3 py-2 rounded-full border border-[#DDDDDD] bg-[#EAF6FD] text-xs font-semibold text-[#1A1A1A] disabled:opacity-60 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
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
        className="w-full min-h-[52px] px-3 rounded-full border border-dashed border-[#5B9CC4] bg-[#EAF6FD] text-sm font-bold text-[#1A1A1A] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
      >
        {t('mandiPicker.missing')}
      </button>
      {showMandiRequest ? (
        <MissingMandiRequest
          defaultRole={role === 'agent' ? 'agent' : role === 'visitor' ? 'visitor' : 'farmer'}
          idPrefix="cg-mandi-request"
        />
      ) : null}
      </div>
      ) : null}
    </section>
  )
}
