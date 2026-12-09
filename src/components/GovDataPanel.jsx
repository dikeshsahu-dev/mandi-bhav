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
    <section id="gov-data-panel" aria-label={t('gov.title')} className="bg-[#FFFFFF] border border-[#DDDDDD] rounded-lg p-3.5 sm:p-4 space-y-3 scroll-mt-24">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="section-label block">{t('gov.section')}</span>
          <h3 className="font-serif text-xl font-bold text-[#1A1A1A] mt-1">{t('gov.title')}</h3>
          <p className="text-xs text-[#595959] mt-1 max-w-2xl">{t('gov.sub')}</p>
        </div>
        <span className="px-2 py-1 rounded-lg border border-[#5B9CC4] text-[#1A1A1A] bg-[#EAF6FD] font-mono text-[10px] font-semibold">
          data.gov.in
        </span>
      </div>

      {govFilter ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border-s-4 border-s-[#147CBD] border-y border-e border-[#DDDDDD] bg-[#EAF6FD] px-3 py-2">
          <p className="text-sm font-semibold text-[#1A1A1A]">
            {t('cgDir.selectedForGov', { market: mandiName(govFilter.market, language, t), district: districtName(govFilter.district, language) })}
          </p>
          <button
            type="button"
            onClick={onClearGovFilter}
            className="inline-flex items-center min-h-[48px] px-3 rounded-full border border-[#DDDDDD] bg-[#FFFFFF] text-xs font-semibold text-[#1A1A1A] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
          >
            {t('cgDir.clearFilter')}
          </button>
        </div>
      ) : null}

      <details className="border border-[#DDDDDD] rounded-lg bg-[#EAF6FD]">
        <summary className="min-h-[48px] px-3 py-3 text-sm font-semibold text-[#1A1A1A] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#147CBD]">
          {t('gov.stepsTitle')}
        </summary>
        <div className="px-3 pb-3 space-y-3">
          <p className="text-sm leading-relaxed text-[#595959]">{t('gov.steps')}</p>
          <a
            href="https://data.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] items-center px-3 rounded-full border border-[#5B9CC4] bg-[#FFFFFF] text-sm font-semibold text-[#1A1A1A] hover:bg-[#EAF6FD] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
          >
            {t('gov.getKey')}
          </a>
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] gap-2 items-end">
            <div>
              <label htmlFor="gov-api-key" className="block text-xs font-semibold text-[#1A1A1A] mb-1.5">
                {t('gov.keyLabel')}
              </label>
              <input
                id="gov-api-key"
                type="password"
                autoComplete="off"
                value={keyInput}
                onChange={(event) => setKeyInput(event.target.value)}
                placeholder={apiKey ? t('gov.keySavedPlaceholder') : t('gov.keyPlaceholder')}
                className="w-full min-h-[48px] px-3 rounded-full bg-[#FFFFFF] border border-[#DDDDDD] text-sm text-[#1A1A1A] focus:outline-none focus:border-[#147CBD]"
              />
            </div>
            <button
              type="button"
              onClick={handleSaveKey}
              disabled={!keyInput.trim()}
              className="min-h-[48px] px-4 rounded-full bg-[#147CBD] hover:bg-[#0B5F94] text-white border border-[#5B9CC4] text-sm font-semibold disabled:opacity-50 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
            >
              {t('gov.saveKey')}
            </button>
            {apiKey ? (
              <button
                type="button"
                onClick={handleRemoveKey}
                className="min-h-[48px] px-4 rounded-full border border-[#DDDDDD] bg-[#FFFFFF] text-sm font-semibold text-[#1A1A1A] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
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
          className="w-full sm:w-auto min-h-[52px] px-4 rounded-full bg-[#147CBD] hover:bg-[#0B5F94] text-white border border-[#5B9CC4] text-sm font-bold disabled:opacity-50 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
        >
          {fetching ? t('gov.fetching') : t('gov.fetch')}
        </button>
        <p role="status" aria-live="polite" className="text-sm text-[#595959]">
          {statusText}
        </p>
      </div>

      {targetRecords.length > 0 ? (
        <div className="overflow-x-auto border border-[#DDDDDD] rounded-lg">
          <table className="sticky-first-col gov-table w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="bg-[#147CBD] text-white text-[11px] font-mono uppercase">
                <th className="px-3 py-2.5">{t('gov.commodity')}</th>
                <th className="px-3 py-2.5">{t('gov.market')}</th>
                <th className="px-3 py-2.5">{t('gov.district')}</th>
                <th className="px-3 py-2.5 text-right">{t('compare.rangePerQuintal')}</th>
                <th className="px-3 py-2.5 text-right">{t('compare.modalPerQuintal')}</th>
                <th className="px-3 py-2.5">{t('gov.arrivalDate')}</th>
                <th className="px-3 py-2.5">{t('gov.source')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDDDDD] text-sm">
              {targetRecords.map((record) => (
                <tr key={record.id} className="bg-[#FFFFFF]">
                  <td className="px-3 py-3 font-semibold text-[#1A1A1A]">
                    {vegName(record.vegetableLabel, language)}
                    {record.variety ? <span className="block text-xs font-normal text-[#595959]">{record.variety}</span> : null}
                  </td>
                  <td className="px-3 py-3">{mandiName(record.market, language, t)}</td>
                  <td className="px-3 py-3">{districtName(record.district, language)}</td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums">
                    <Ltr>{formatINR(record.minPrice)}–{formatINR(record.maxPrice)}</Ltr>
                  </td>
                  <td className="px-3 py-3 text-right font-mono font-bold text-[#1A1A1A] tabular-nums">
                    <Ltr>{formatINR(record.modalPrice)}</Ltr>
                  </td>
                  <td className="px-3 py-3 font-mono tabular-nums">
                    <Ltr>{formatDisplayDate(record.arrivalDate)}</Ltr>
                  </td>
                  <td className="px-3 py-3">
                    <span className="px-2 py-1 rounded-lg bg-[#147CBD] text-white font-mono text-[10px] font-semibold">
                      {t('board.sourceGovt')}
                    </span>
                    <span className="block text-[11px] text-[#595959] mt-1">{record.sourceLabel}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  )
}
