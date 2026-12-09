import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import {
  clearGovApiKey,
  fetchGovPrices,
  filterTargetMarkets,
  loadGovApiKey,
  saveGovApiKey,
} from '../services/govData'
import { formatDisplayDate, formatINR } from '../utils/format'
import Ltr from './Ltr'
import { districtName, mandiName, vegName } from '../utils/localizedNames'

const CACHE_KEY = 'mandi_bhav_govt_prices_cache_v1'

function loadCache() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(CACHE_KEY) || 'null')
    if (parsed && Array.isArray(parsed.records)) return parsed
  } catch {
    // Ignore malformed cache.
  }
  return { records: [], fetchedAt: null }
}

export default function GovDataPanel({ govFilter = null, onClearGovFilter }) {
  const { t, language } = useLanguage()
  const [apiKey, setApiKey] = useState(() => loadGovApiKey())
  const [keyInput, setKeyInput] = useState('')
  const [status, setStatus] = useState(() => (loadGovApiKey() ? 'ready' : 'no-key'))
  const [cache, setCache] = useState(loadCache)
  const [fetching, setFetching] = useState(false)
  const targetRecords = govFilter
    ? cache.records.filter(
        (record) =>
          record.market.toLowerCase().includes(govFilter.market.toLowerCase()) &&
          (!govFilter.district ||
            record.district.toLowerCase().includes(govFilter.district.toLowerCase())),
      )
    : filterTargetMarkets(cache.records)

  const handleSaveKey = () => {
    const saved = saveGovApiKey(keyInput)
    setApiKey(saved)
    setKeyInput('')
    setStatus(saved ? 'key-saved' : 'no-key')
  }

  const handleRemoveKey = () => {
    clearGovApiKey()
    setApiKey('')
    setStatus('no-key')
  }

  const handleFetch = async () => {
    setFetching(true)
    const result = await fetchGovPrices({
      apiKey,
      state: 'Chhattisgarh',
      district: govFilter?.district,
      market: govFilter?.market,
      limit: 100,
    })
    setFetching(false)
    setStatus(result.status)
    if (result.status === 'ok') {
      const nextCache = { records: result.records, fetchedAt: Date.now() }
      setCache(nextCache)
      try {
        window.localStorage.setItem(CACHE_KEY, JSON.stringify(nextCache))
      } catch {
        // Cache is optional.
      }
    }
  }

  const fetchRef = useRef(handleFetch)
  fetchRef.current = handleFetch
  useEffect(() => {
    if (govFilter && apiKey) fetchRef.current()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [govFilter?.nonce])

  const statusText = {
    'no-key': t('gov.noKey'),
    ready: t('gov.ready'),
    'key-saved': t('gov.keySaved'),
    'invalid-key': t('gov.invalidKey'),
    'network-error': t('gov.networkError'),
    empty: t('gov.empty'),
    ok: t('gov.success', { count: targetRecords.length }),
  }[status]

  return (
    <section id="gov-data-panel" aria-label={t('gov.title')} className="bg-[#FFFFFF] border border-[#E4E7EC] rounded-[3px] p-3.5 sm:p-4 space-y-3 scroll-mt-24">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="section-label block">{t('gov.section')}</span>
          <h3 className="font-serif text-xl font-bold text-[#0B2A4A] mt-1">{t('gov.title')}</h3>
          <p className="text-xs text-[#475467] mt-1 max-w-2xl">{t('gov.sub')}</p>
        </div>
        <span className="px-2 py-1 rounded-[4px] border border-[#0B2A4A] text-[#0B2A4A] bg-[#F0F9FF] font-mono text-[10px] font-semibold">
          AGMARKNET
        </span>
      </div>

      {govFilter ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[3px] border-s-4 border-s-[#0B2A4A] border-y border-e border-[#E4E7EC] bg-[#E0F2FE] px-3 py-2">
          <p className="text-sm font-semibold text-[#101828]">
            {t('cgDir.selectedForGov', { market: mandiName(govFilter.market, language, t), district: districtName(govFilter.district, language) })}
          </p>
          <button
            type="button"
            onClick={onClearGovFilter}
            className="inline-flex items-center min-h-[48px] px-3 rounded-[3px] border border-[#E4E7EC] bg-[#FFFFFF] text-xs font-semibold text-[#101828] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
          >
            {t('cgDir.clearFilter')}
          </button>
        </div>
      ) : null}

      <details className="border border-[#E4E7EC] rounded-[3px] bg-[#F0F9FF]">
        <summary className="min-h-[48px] px-3 py-3 text-sm font-semibold text-[#101828] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0B2A4A]">
          {t('gov.stepsTitle')}
        </summary>
        <div className="px-3 pb-3 space-y-3">
          <p className="text-sm leading-relaxed text-[#475467]">{t('gov.steps')}</p>
          <a
            href="https://data.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] items-center px-3 rounded-[4px] border border-[#0B2A4A] bg-[#FFFFFF] text-sm font-semibold text-[#0B2A4A] hover:bg-[#F0F9FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
          >
            {t('gov.getKey')}
          </a>
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] gap-2 items-end">
            <div>
              <label htmlFor="gov-api-key" className="block text-xs font-semibold text-[#101828] mb-1.5">
                {t('gov.keyLabel')}
              </label>
              <input
                id="gov-api-key"
                type="password"
                autoComplete="off"
                value={keyInput}
                onChange={(event) => setKeyInput(event.target.value)}
                placeholder={apiKey ? t('gov.keySavedPlaceholder') : t('gov.keyPlaceholder')}
                className="w-full min-h-[48px] px-3 rounded-[4px] bg-[#FFFFFF] border border-[#E4E7EC] text-sm text-[#101828] focus:outline-none focus:border-[#0B2A4A]"
              />
            </div>
            <button
              type="button"
              onClick={handleSaveKey}
              disabled={!keyInput.trim()}
              className="min-h-[48px] px-4 rounded-[3px] bg-[#0B2A4A] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
            >
              {t('gov.saveKey')}
            </button>
            {apiKey ? (
              <button
                type="button"
                onClick={handleRemoveKey}
                className="min-h-[48px] px-4 rounded-[3px] border border-[#E4E7EC] bg-[#FFFFFF] text-sm font-semibold text-[#101828] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
              >
                {t('gov.removeKey')}
              </button>
            ) : null}
          </div>
        </div>
      </details>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleFetch}
          disabled={!apiKey || fetching}
          className="w-full sm:w-auto min-h-[52px] px-4 rounded-[3px] bg-[#0B2A4A] text-white text-sm font-bold disabled:opacity-50 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
        >
          {fetching ? t('gov.fetching') : t('gov.fetch')}
        </button>
        <p role="status" aria-live="polite" className="text-sm text-[#475467]">
          {statusText}
        </p>
      </div>

      {targetRecords.length > 0 ? (
        <div className="overflow-x-auto border border-[#E4E7EC] rounded-[3px]">
          <table className="sticky-first-col gov-table w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="bg-[#0B2A4A] text-white text-[11px] font-mono uppercase">
                <th className="px-3 py-2.5">{t('gov.commodity')}</th>
                <th className="px-3 py-2.5">{t('gov.market')}</th>
                <th className="px-3 py-2.5">{t('gov.district')}</th>
                <th className="px-3 py-2.5 text-right">{t('compare.rangePerQuintal')}</th>
                <th className="px-3 py-2.5 text-right">{t('compare.modalPerQuintal')}</th>
                <th className="px-3 py-2.5">{t('gov.arrivalDate')}</th>
                <th className="px-3 py-2.5">{t('gov.source')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7EC] text-sm">
              {targetRecords.map((record) => (
                <tr key={record.id} className="bg-[#FFFFFF]">
                  <td className="px-3 py-3 font-semibold text-[#101828]">
                    {vegName(record.vegetableLabel, language)}
                    {record.variety ? <span className="block text-xs font-normal text-[#475467]">{record.variety}</span> : null}
                  </td>
                  <td className="px-3 py-3">{mandiName(record.market, language, t)}</td>
                  <td className="px-3 py-3">{districtName(record.district, language)}</td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums">
                    <Ltr>{formatINR(record.minPrice)}–{formatINR(record.maxPrice)}</Ltr>
                  </td>
                  <td className="px-3 py-3 text-right font-mono font-bold text-[#0B2A4A] tabular-nums">
                    <Ltr>{formatINR(record.modalPrice)}</Ltr>
                  </td>
                  <td className="px-3 py-3 font-mono tabular-nums">
                    <Ltr>{formatDisplayDate(record.arrivalDate)}</Ltr>
                  </td>
                  <td className="px-3 py-3">
                    <span className="px-2 py-1 rounded-[4px] bg-[#0B2A4A] text-white font-mono text-[10px] font-semibold">
                      {t('board.sourceGovt')}
                    </span>
                    <span className="block text-[11px] text-[#475467] mt-1">{record.sourceLabel}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-xs text-[#475467] border border-dashed border-[#E4E7EC] rounded-[3px] px-3 py-3">
          {t('gov.demoStill')}
        </p>
      )}
    </section>
  )
}
