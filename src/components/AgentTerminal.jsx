import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { findAgentForMandi, phoneDigits } from '../data/agents'
import { DISPATCH_ORIGINS, MANDI_DETAILS } from '../data/seedData'
import { useLanguage } from '../i18n/LanguageContext'
import { analyzeMandiLot } from '../utils/agentEngine'
import { formatChangePct, formatINR, formatSignedINR } from '../utils/format'
import {
  CheckIcon,
  MapPinIcon,
  PhoneIcon,
  PlayIcon,
  RotateCcwIcon,
  ShieldCheckIcon,
  TerminalIcon,
} from './Icons'
import Ltr from './Ltr'
import VegetableIcon from './VegetableIcon'
import {
  addDecisionHistory,
  buildDecisionShareText,
  loadDecisionHistory,
  saveDecisionHistory,
  whatsappShareUrl,
} from '../utils/productTools'
import { formatUpdatedAt } from '../utils/priceTrust'
import {
  buildGoogleDirectionsUrl,
  clearGoogleMapsKey,
  loadGoogleMapsKey,
  buildGoogleMapsPlaceUrl,
  resolveDistances,
  saveGoogleMapsKey,
} from '../services/transport'
import { ShareIcon } from './Icons'
import { mandiName, originName, vegName } from '../utils/localizedNames'

const LOT_PRESETS = [10, 25, 50, 100]

export default function AgentTerminal({
  quotes,
  mandis,
  vegetables,
  selectedVegId,
  onSelectVegId,
  lotQuintals,
  onLotQuintalsChange,
  originId,
  onOriginChange,
  runSignal,
  onOpenBoardForVeg,
  preferredPlace,
  preferredPlaceDetails,
}) {
  const { t, language } = useLanguage()
  const [visibleStepsCount, setVisibleStepsCount] = useState(0)
  const [status, setStatus] = useState('idle') // 'idle' | 'running' | 'complete'
  const [analysisSnapshot, setAnalysisSnapshot] = useState(null)
  const [whatIfMandi, setWhatIfMandi] = useState(mandis[0])
  const [whatIfDelta, setWhatIfDelta] = useState(0)
  const [decisionHistory, setDecisionHistory] = useState(() => loadDecisionHistory())
  const [transport, setTransport] = useState({ source: 'estimate', status: 'no-place', distances: {} })
  const [googleKey, setGoogleKey] = useState(() => loadGoogleMapsKey())
  const [googleKeyInput, setGoogleKeyInput] = useState('')
  const [googleKeySaved, setGoogleKeySaved] = useState(false)

  const timersRef = useRef([])
  const lotQuintalsRef = useRef(lotQuintals)
  const originIdRef = useRef(originId)
  const selectedVegIdRef = useRef(selectedVegId)
  const routeOverridesRef = useRef({})

  lotQuintalsRef.current = lotQuintals
  originIdRef.current = originId
  selectedVegIdRef.current = selectedVegId

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }, [])

  const runAgent = useCallback(
    (vegIdToRun, qtyToRun, originToRun) => {
      clearTimers()
      const result = analyzeMandiLot({
        quotes,
        vegetables,
        vegetableId: vegIdToRun,
        lotQuintals: qtyToRun,
        originId: originToRun,
        routeOverrides: routeOverridesRef.current,
        language,
        t,
      })

      if (!result) {
        setAnalysisSnapshot(null)
        setVisibleStepsCount(0)
        setStatus('idle')
        return
      }

      setAnalysisSnapshot(result)
      setVisibleStepsCount(0)
      setStatus('running')

      const totalSteps = result.steps.length
      result.steps.forEach((_, idx) => {
        const timerId = window.setTimeout(() => {
          setVisibleStepsCount(idx + 1)
          if (idx === totalSteps - 1) {
            setStatus('complete')
          }
        }, 60 + idx * 90)
        timersRef.current.push(timerId)
      })
    },
    [clearTimers, quotes, vegetables, language, t],
  )

  useEffect(() => {
    runAgent(selectedVegId, lotQuintalsRef.current, originIdRef.current)
    return () => clearTimers()
  }, [selectedVegId, quotes, runAgent, clearTimers])

  useEffect(() => {
    let cancelled = false
    if (!preferredPlace) {
      routeOverridesRef.current = {}
      setTransport({ source: 'estimate', status: 'no-place', distances: {} })
      return undefined
    }
    setTransport((current) => ({ ...current, status: 'loading' }))
    resolveDistances({ place: preferredPlace, mandis, googleKey, originCoords: preferredPlaceDetails })
      .then((result) => {
        if (cancelled) return
        routeOverridesRef.current = result.distances
        setTransport(result)
        runAgent(selectedVegIdRef.current, lotQuintalsRef.current, originIdRef.current)
      })
      .catch(() => {
        if (cancelled) return
        routeOverridesRef.current = {}
        setTransport({ source: 'estimate', status: 'network-error', distances: {} })
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preferredPlace, preferredPlaceDetails, googleKey])

  const firstRunSignalRef = useRef(runSignal)
  useEffect(() => {
    if (runSignal === firstRunSignalRef.current) return
    runAgent(selectedVegId, lotQuintalsRef.current, originIdRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runSignal])

  useEffect(() => {
    if (status !== 'complete' || !analysisSnapshot) return
    setDecisionHistory((current) => {
      const next = addDecisionHistory(current, {
        vegetableId: analysisSnapshot.vegetable.id,
        vegetableLabel: analysisSnapshot.vegetable.id,
        quantity: analysisSnapshot.lotQuintals,
        originId: analysisSnapshot.origin.id,
        originLabel: preferredPlace || '',
        winnerMandi: analysisSnapshot.best.mandi,
        netRealization: analysisSnapshot.best.netRealization,
        netPerQuintal: analysisSnapshot.best.netPerQuintal,
      })
      if (next !== current) saveDecisionHistory(next)
      return next
    })
  }, [status, analysisSnapshot, preferredPlace])

  const handleRunClick = (e) => {
    e.preventDefault()
    runAgent(selectedVegId, lotQuintals, originId)
  }

  const handleClear = () => {
    clearTimers()
    setStatus('idle')
    setVisibleStepsCount(0)
    setAnalysisSnapshot(null)
  }

  // Show the report as soon as the calculation exists; the log keeps
  // streaming for transparency, but money figures are always final.
  const isDecisionReady = Boolean(analysisSnapshot)
  const displayedProfitGain = analysisSnapshot?.profitGain || 0
  const displayedNetRealization = analysisSnapshot?.best?.netRealization || 0

  const visibleLogs = useMemo(() => {
    if (!analysisSnapshot) return []
    return analysisSnapshot.steps.slice(0, visibleStepsCount)
  }, [analysisSnapshot, visibleStepsCount])

  const whatIfResult = useMemo(() => {
    if (!analysisSnapshot) return null
    return analyzeMandiLot({
      quotes,
      vegetables,
      vegetableId: analysisSnapshot.vegetable.id,
      lotQuintals: analysisSnapshot.lotQuintals,
      originId: analysisSnapshot.origin.id,
      priceAdjustments: { [whatIfMandi]: whatIfDelta },
      routeOverrides: transport.distances,
      language,
      t,
    })
  }, [analysisSnapshot, quotes, vegetables, whatIfMandi, whatIfDelta, transport.distances, language, t])

  const runnerUp = analysisSnapshot?.rows?.[1] || null
  const confidence = analysisSnapshot?.confidence || null
  const freshnessLabel = confidence
    ? t(
        confidence.freshness === 'veryStale'
          ? 'terminal.veryStaleQuote'
          : confidence.freshness === 'stale'
            ? 'terminal.staleQuote'
            : 'terminal.freshQuote',
      )
    : ''

  const bestMeta = analysisSnapshot?.best
    ? MANDI_DETAILS[analysisSnapshot.best.mandi]
    : null

  return (
    <section aria-label={t('tab.terminal')} className="space-y-4">
      {/* Control / Dispatch Bar */}
      <form
        onSubmit={handleRunClick}
        className="bg-[#FFFFFF] border border-[#DDDDDD] rounded-lg p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#DDDDDD]">
          <div>
            <span className="section-label block">{t('tab.terminal')}</span>
            {preferredPlace ? (
              <p className="text-xs font-medium text-[#1A1A1A] mt-1">
                {t('place.greeting', { place: preferredPlace })}
                {preferredPlaceDetails ? (
                  <>
                    {' · '}
                    <a
                      href={buildGoogleMapsPlaceUrl(preferredPlaceDetails)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#147CBD] underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD] rounded"
                    >
                      {t('place.viewOnGoogleMaps')}
                    </a>
                  </>
                ) : null}
              </p>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-[#595959] tabular-nums">
              1.5% shulk + 2% commission + ₹25/q hamali
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-4">
            <label
              htmlFor="terminal-veg-select"
              className="flex items-center gap-2 text-xs font-medium text-[#1A1A1A] mb-1"
            >
              <VegetableIcon
                vegetable={vegetables.find((veg) => veg.id === selectedVegId)}
                className="w-7 h-7 shrink-0"
              />
              <span>{t('terminal.commodity')}</span>
            </label>
            <select
              id="terminal-veg-select"
              value={selectedVegId}
              onChange={(e) => onSelectVegId(e.target.value)}
              className="w-full min-h-[52px] px-3 rounded-full bg-[#EAF6FD] border border-[#DDDDDD] text-base sm:text-sm font-medium text-[#1A1A1A] focus:outline-none focus:border-[#147CBD] focus:bg-[#FFFFFF]"
            >
              {vegetables.map((veg) => (
                <option key={veg.id} value={veg.id}>
                  {veg.code} — {vegName(veg, language)}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="terminal-lot-input"
                className="text-xs font-medium text-[#1A1A1A]"
              >
                {t('terminal.lotVolume')}
              </label>
              <div className="flex items-center gap-1">
                    {LOT_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      onLotQuintalsChange(preset)
                      runAgent(selectedVegId, preset, originId)
                    }}
                    className={`min-h-[48px] min-w-[48px] px-1.5 rounded-full font-mono text-[10px] border cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD] ${
                      Number(lotQuintals) === preset
                        ? 'bg-[#147CBD] text-white border-[#0B5F94]'
                        : 'bg-[#EAF6FD] text-[#595959] border-[#DDDDDD] hover:text-[#0B5F94]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
            <input
              id="terminal-lot-input"
              type="number"
              min="1"
              max="500"
              value={lotQuintals}
              onChange={(e) => onLotQuintalsChange(Math.max(1, Math.min(500, Number(e.target.value) || 1)))}
              className="w-full min-h-[52px] px-3 rounded-full bg-[#EAF6FD] border border-[#DDDDDD] font-mono text-base sm:text-sm font-semibold text-[#1A1A1A] tabular-nums focus:outline-none focus:border-[#147CBD] focus:bg-[#FFFFFF]"
            />
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="terminal-origin-select"
              className="block text-xs font-medium text-[#1A1A1A] mb-1"
            >
              {t('terminal.dispatchOrigin')}
            </label>
            <select
              id="terminal-origin-select"
              value={originId}
              onChange={(e) => {
                const nextOrigin = e.target.value
                onOriginChange(nextOrigin)
                runAgent(selectedVegId, lotQuintals, nextOrigin)
              }}
              className="w-full min-h-[52px] px-3 rounded-full bg-[#EAF6FD] border border-[#DDDDDD] text-base sm:text-sm font-medium text-[#1A1A1A] focus:outline-none focus:border-[#147CBD] focus:bg-[#FFFFFF]"
            >
              {DISPATCH_ORIGINS.map((origin) => (
                <option key={origin.id} value={origin.id}>
                  {originName(origin, language, t)}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 flex items-center gap-2">
            <button
              type="submit"
              className="flex-1 min-h-[52px] px-3 rounded-full bg-[#147CBD] hover:bg-[#0B5F94] text-white border border-[#5B9CC4] text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#147CBD] focus:ring-offset-2 focus:ring-offset-[#FFFFFF]"
            >
              <PlayIcon className="w-3.5 h-3.5" />
              <span>{t('terminal.runAgent')}</span>
            </button>
            <button
              type="button"
              onClick={handleClear}
              title={t('terminal.clearLog')}
              aria-label={t('terminal.clearLog')}
              className="min-h-[48px] min-w-[48px] px-2.5 rounded-full border border-[#DDDDDD] bg-[#FFFFFF] hover:bg-[#EAF6FD] text-[#595959] hover:text-[#0B5F94] inline-flex items-center justify-center transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#147CBD]"
            >
              <RotateCcwIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#DDDDDD] space-y-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="section-label">{t('transport.title')}</span>
            <span
              role="status"
              aria-live="polite"
              className="text-xs font-medium text-[#1A1A1A]"
            >
              {transport.status === 'loading'
                ? t('transport.loading')
                : transport.source === 'google'
                  ? t('transport.sourceGoogle')
                  : transport.source === 'osm'
                    ? t('transport.sourceOsm')
                    : t('transport.sourceEstimate')}
              {preferredPlace ? ` · ${t('transport.fromPlace', { place: preferredPlace })}` : ''}
            </span>
          </div>
          {!preferredPlace ? (
            <p className="text-xs text-[#595959]">{t('transport.noPlace')}</p>
          ) : transport.status === 'place-not-found' ? (
            <p className="text-xs text-[#B91C1C]">{t('transport.placeNotFound')}</p>
          ) : transport.status === 'network-error' ? (
            <p className="text-xs text-[#B91C1C]">{t('transport.networkError')}</p>
          ) : null}
          {transport.googleStatus === 'invalid-key' ? (
            <p className="text-xs text-[#B91C1C]">{t('transport.googleInvalid')}</p>
          ) : null}
          {googleKeySaved ? (
            <p role="status" className="text-xs font-medium text-[#15803D]">{t('transport.keySaved')}</p>
          ) : null}
          <details className="border border-[#DDDDDD] rounded-lg bg-[#EAF6FD]">
            <summary className="min-h-[48px] px-3 py-3 text-sm font-semibold text-[#1A1A1A] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#147CBD]">
              {t('transport.googleTitle')}
            </summary>
            <div className="px-3 pb-3 space-y-3">
              <p className="text-sm leading-relaxed text-[#595959]">{t('transport.googleSteps')}</p>
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] gap-2 items-end">
                <div>
                  <label htmlFor="google-maps-key" className="block text-xs font-semibold text-[#1A1A1A] mb-1.5">
                    {t('transport.googleKeyLabel')}
                  </label>
                  <input
                    id="google-maps-key"
                    type="password"
                    autoComplete="off"
                    value={googleKeyInput}
                    onChange={(event) => setGoogleKeyInput(event.target.value)}
                    placeholder={googleKey ? t('gov.keySavedPlaceholder') : t('gov.keyPlaceholder')}
                    className="w-full min-h-[48px] px-3 rounded-full bg-[#FFFFFF] border border-[#DDDDDD] text-sm text-[#1A1A1A] focus:outline-none focus:border-[#147CBD]"
                  />
                </div>
                <button
                  type="button"
                  disabled={!googleKeyInput.trim()}
                  onClick={() => {
                    const saved = saveGoogleMapsKey(googleKeyInput)
                    setGoogleKey(saved)
                    setGoogleKeyInput('')
                    setGoogleKeySaved(Boolean(saved))
                  }}
                  className="min-h-[48px] px-4 rounded-full bg-[#147CBD] hover:bg-[#0B5F94] text-white border border-[#5B9CC4] text-sm font-semibold disabled:opacity-50 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
                >
                  {t('gov.saveKey')}
                </button>
                {googleKey ? (
                  <button
                    type="button"
                    onClick={() => {
                      clearGoogleMapsKey()
                      setGoogleKey('')
                      setGoogleKeySaved(false)
                    }}
                    className="min-h-[48px] px-4 rounded-full border border-[#DDDDDD] bg-[#FFFFFF] text-sm font-semibold text-[#1A1A1A] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
                  >
                    {t('gov.removeKey')}
                  </button>
                ) : null}
              </div>
            </div>
          </details>
        </div>
      </form>

      {/* Main Structured 12-Col Terminal Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Agent log panel: dark slate */}
        <div className="lg:col-span-5 bg-[#263645] border border-[#263645] rounded-lg flex flex-col min-h-[260px] lg:min-h-[380px]">
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TerminalIcon className="w-4 h-4 text-[#D6EEFA]" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-white">
                {t('terminal.agentLog')}
              </span>
            </div>
            <div className="flex items-center gap-2 font-mono text-[11px]">
              <span className="text-[#D6EEFA] tabular-nums">
                <Ltr>{analysisSnapshot ? `${visibleLogs.length}/${analysisSnapshot.steps.length}` : '0/0'}</Ltr>
              </span>
              <span
                className={`px-2 py-0.5 rounded-lg border text-[10px] font-semibold uppercase tracking-wider ${
                  status === 'running'
                    ? 'border-white text-white'
                    : status === 'complete'
                      ? 'border-[#15803D] bg-[#15803D] text-white'
                      : 'border-white/20 text-[#D6EEFA]'
                }`}
              >
                {t(status === 'running' ? 'terminal.running' : status === 'complete' ? 'terminal.complete' : 'terminal.idle')}
              </span>
            </div>
          </div>

          <div
            dir="ltr"
            className="flex-1 p-3.5 sm:p-4 font-mono text-[13px] leading-relaxed overflow-y-auto max-h-[320px] lg:max-h-none space-y-2.5 text-left"
            aria-live="polite"
          >
            {visibleLogs.length === 0 ? (
              <div className="h-full flex flex-col justify-center text-left py-8 px-2 border border-dashed border-white/15 rounded-lg">
                <p className="text-xs font-semibold text-white">
                  {t('terminal.idleTitle')}
                </p>
                <p className="text-[11px] text-[#D6EEFA] mt-1.5 leading-relaxed">
                  {t('terminal.idleBody')}
                </p>
              </div>
            ) : (
              visibleLogs.map((line) => {
                const isTool = line.type === 'tool_call'
                const isSuccess = line.type === 'success'

                return (
                  <div
                    key={line.id}
                    className="animate-log-line flex items-start gap-2 border-b border-white/5 pb-2 last:border-b-0"
                  >
                    <span className="text-[#595959] text-[11px] tabular-nums shrink-0 pt-0.5">
                      [{line.time}]
                    </span>
                    <div className="min-w-0 flex-1">
                      {isTool ? (
                        <div className="flex items-start gap-1.5">
                          <span className="px-1.5 py-0.5 rounded-full bg-white/10 border border-white/40 text-white text-[10px] font-semibold shrink-0">
                            {line.tag}
                          </span>
                          <span className="text-white break-words">{line.text}</span>
                        </div>
                      ) : isSuccess ? (
                        <div className="flex items-start gap-1.5">
                          <span className="inline-flex items-center justify-center w-4 h-4 rounded-lg bg-[#15803D] text-white shrink-0 mt-0.5">
                            <CheckIcon className="w-3 h-3" />
                          </span>
                          <span className="text-white/95 break-words">{line.text}</span>
                        </div>
                      ) : (
                        <div className="flex items-start gap-1.5">
                          <span className="px-1.5 py-0.5 rounded-full border border-white/20 text-[#D6EEFA] text-[10px] font-semibold shrink-0">
                            {line.tag}
                          </span>
                          <span className="text-white/85 break-words">{line.text}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>

          <div className="px-4 py-2.5 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-[#D6EEFA]">
            <span>digimandi@mandi-agent:~$</span>
            <span className="tabular-nums">
              {analysisSnapshot
                ? `₹/quintal · ${analysisSnapshot.lotQuintals}`
                : t('terminal.idle')}
            </span>
          </div>
        </div>

        {/* RIGHT STACK: Decision Report + Financial Comparison Table */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* DECISION REPORT (Editorial Summary Block) */}
          <div className="bg-[#FFFFFF] border border-[#DDDDDD] rounded-lg p-3.5 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DDDDDD]">
              <span className="section-label">{t('terminal.decisionReport')}</span>
              {analysisSnapshot ? (
                <span className="font-mono text-[11px] text-[#595959] tabular-nums">
                  <Ltr>{analysisSnapshot.vegetable.code} · {analysisSnapshot.lotQuintals}</Ltr> &middot; {vegName(analysisSnapshot.vegetable, language)} &middot; {originName(analysisSnapshot.origin, language, t)}
                </span>
              ) : null}
            </div>

            {!isDecisionReady ? (
              <div className="py-6 space-y-2">
                <h2 className="font-serif text-xl font-bold tracking-[-0.02em] text-[#1A1A1A]">
                  {status === 'running'
                    ? t('terminal.calculating')
                    : t('terminal.noReport')}
                </h2>
                <p className="text-sm text-[#595959] leading-relaxed">
{t('terminal.noReportSub')}
                </p>
              </div>
            ) : (
              <div className="pt-4 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-[#EAF6FD] border border-[#DDDDDD] text-[#1A1A1A] font-mono text-[10px] font-semibold uppercase tracking-wider mb-2">
                      <span>{t('terminal.recommended')}</span>
                    </div>
                    <h2 className="font-serif text-[22px] sm:text-3xl font-bold tracking-[-0.025em] text-[#1A1A1A] leading-tight">
                      {t('terminal.sellAt', { mandi: mandiName(analysisSnapshot.best.mandi, language, t) })}
                    </h2>
                    <p className="text-xs text-[#595959] mt-1 flex items-center gap-1.5 flex-wrap">
                      <MapPinIcon className="w-3.5 h-3.5 text-[#1A1A1A]" />
                      <span>
                        {bestMeta ? (['hi', 'cg', 'mr'].includes(language) ? mandiName(analysisSnapshot.best.mandi, language, t) : bestMeta.market) : mandiName(analysisSnapshot.best.mandi, language, t)}
                      </span>
                    </p>
                  </div>

                  <div className="sm:text-right border-t sm:border-t-0 sm:border-l border-[#DDDDDD] pt-3 sm:pt-0 sm:pl-5 shrink-0">
                    <span className="section-label block">{t('terminal.netAdvantageVs', { mandi: mandiName(analysisSnapshot.baseline.mandi, language, t) })}</span>
                    <div className="font-mono text-[28px] sm:text-4xl font-bold text-[#15803D] tabular-nums tracking-tight mt-0.5 break-words">
                      <Ltr>{formatSignedINR(displayedProfitGain)}</Ltr>
                    </div>
                    <span className="font-mono text-[11px] text-[#595959] tabular-nums block mt-0.5">
                      {t('terminal.netTotalLabel')}: <Ltr>{formatINR(displayedNetRealization)}</Ltr> (<Ltr>{formatINR(analysisSnapshot.best.netPerQuintal)}</Ltr> {t('common.perQuintal')})
                    </span>
                  </div>
                </div>


                {confidence ? (
                  <div className="rounded-lg border border-[#DDDDDD] bg-[#EAF6FD] px-4 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="section-label">{t('terminal.confidence')}</span>
                      <span className="font-mono text-xl font-bold tabular-nums text-[#1A1A1A]">
                        <Ltr>{confidence.score}%</Ltr>
                      </span>
                    </div>
                    <div
                      className="mt-2 h-2 rounded bg-[#D6EEFA] overflow-hidden"
                      role="img"
                      aria-label={`${t('terminal.confidence')}: ${confidence.score}%`}
                    >
                      <div
                        className="h-full bg-[#15803D] transition-[width] duration-300"
                        style={{ width: `${confidence.score}%` }}
                      />
                    </div>
                    <p className="text-xs text-[#595959] mt-2">
                      {t('terminal.confidenceReason', {
                        margin: confidence.marginPct,
                        freshness: freshnessLabel,
                        source: t(
                          confidence.verified
                            ? 'terminal.verifiedSource'
                            : 'terminal.unverifiedSource',
                        ),
                      })}
                    </p>
                    {runnerUp ? (
                      <p className="text-sm font-medium text-[#1A1A1A] mt-2 leading-relaxed">
                        {t('terminal.whyWins', {
                          mandi: mandiName(analysisSnapshot.best.mandi, language, t),
                          runner: mandiName(runnerUp.mandi, language, t),
                          amount: `\u2066${formatINR(analysisSnapshot.best.netRealization - runnerUp.netRealization)}\u2069`,
                        })}
                      </p>
                    ) : null}
                  </div>
                ) : null}

                {analysisSnapshot.rows.length > 1 ? (
                  <div className="rounded-lg border border-[#DDDDDD] bg-[#FFFFFF] px-4 py-3">
                    <span className="section-label block">{t('terminal.whyNotTitle')}</span>
                    <ul className="mt-2 space-y-2 text-sm leading-relaxed text-[#1A1A1A]">
                      {analysisSnapshot.rows.slice(1, 6).map((row) => (
                        <li key={`why-not-${row.id}`}>
                          {t(row.modalPrice > analysisSnapshot.best.modalPrice ? 'terminal.whyNotHigher' : 'terminal.whyNotLower', {
                            mandi: mandiName(row.mandi, language, t),
                            best: mandiName(analysisSnapshot.best.mandi, language, t),
                            amount: `\u2066${formatINR(analysisSnapshot.best.netRealization - row.netRealization)}\u2069`,
                            deductions: `\u2066${formatINR(row.totalDeductions)}\u2069`,
                          })}
                        </li>
                      ))}
                    </ul>
                    <a
                      href={whatsappShareUrl(buildDecisionShareText({
                        vegetable: analysisSnapshot.vegetable,
                        quantity: analysisSnapshot.lotQuintals,
                        originLabel: preferredPlace || originName(analysisSnapshot.origin, language, t),
                        best: analysisSnapshot.best,
                        language,
                        t,
                      }))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 min-h-[48px] px-4 rounded-full border border-[#5B9CC4] text-[#1A1A1A] text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-[#EAF6FD] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
                    >
                      <ShareIcon className="w-4 h-4" />
                      {t('terminal.shareDecision')}
                    </a>
                  </div>
                ) : null}

                <div className="pt-3 border-t border-[#DDDDDD]">
                  <span className="section-label block">{t('transport.directions')}</span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {analysisSnapshot.rows.slice(0, 6).map((row) => (
                      <a
                        key={`directions-${row.id}`}
                        href={buildGoogleDirectionsUrl({
                          origin: preferredPlace || analysisSnapshot.origin.label,
                          mandi: row.mandi,
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${t('transport.directions')}: ${mandiName(row.mandi, language, t)}`}
                        className="min-h-[48px] px-3 rounded-full border border-[#5B9CC4] text-[#1A1A1A] text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-[#EAF6FD] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
                      >
                        <MapPinIcon className="w-4 h-4" />
                        <span>{mandiName(row.mandi, language, t)}</span>
                        <span className="font-mono text-[11px] tabular-nums">
                          <Ltr>{row.distanceKm} km</Ltr>
                        </span>
                      </a>
                    ))}
                  </div>
                </div>

                {(() => {
                  const mandiAgent = findAgentForMandi(analysisSnapshot.best.mandi)
                  if (!mandiAgent) return null
                  return (
                    <div className="pt-3 border-t border-[#DDDDDD] flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs">
                        <span className="section-label block">
                          {t('terminal.talkToAgent')}
                        </span>
                        <span className="font-semibold text-[#1A1A1A] text-sm">
                          {mandiAgent.name}
                        </span>
                        <span className="text-[#595959]">
                          {' '}
                          &middot; {mandiName(mandiAgent.place, language, t)} &middot;{' '}
                        </span>
                        <span className="font-mono font-bold text-[#1A1A1A] tabular-nums">
                          <Ltr>{mandiAgent.phone}</Ltr>
                        </span>
                        <span className="ml-2 px-1.5 py-0.5 rounded-full bg-[#EAF6FD] text-[#1A1A1A] border border-[#DDDDDD] font-mono font-semibold text-[10px]">
                          DEMO
                        </span>
                      </div>
                      <a
                        href={`tel:+91${phoneDigits(mandiAgent.phone)}`}
                        aria-label={`${t('directory.call')}: ${mandiAgent.name}, ${mandiAgent.phone}`}
                        className="min-h-[48px] px-4 rounded-full bg-[#147CBD] hover:bg-[#0B5F94] text-white border border-[#5B9CC4] text-sm font-semibold inline-flex items-center gap-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
                      >
                        <PhoneIcon className="w-4 h-4" />
                        <span>{t('directory.call')}</span>
                      </a>
                    </div>
                  )
                })()}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#595959] border-t border-[#DDDDDD]">
                  <span className="inline-flex items-center gap-1.5">
                    {analysisSnapshot.best.isVerified ? (
                      <ShieldCheckIcon className="w-3.5 h-3.5 text-[#15803D]" />
                    ) : null}
                    <span>
                      {t('terminal.quoteBy', {
                        name: analysisSnapshot.best.agentName,
                        id: analysisSnapshot.best.verifiedIdLabel,
                      })}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenBoardForVeg(vegName(analysisSnapshot.vegetable, language))}
                    className="inline-flex items-center gap-1 min-h-[48px] px-2 font-mono text-[11px] font-semibold text-[#1A1A1A] hover:underline cursor-pointer whitespace-normal text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD] rounded-full"
                  >
                    <span>{t('terminal.inspectBoard', { code: analysisSnapshot.vegetable.code })}</span><span aria-hidden="true" className="shrink-0">&rarr;</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* MANDI COMPARISON (Financial Table) */}
          <div className="bg-[#FFFFFF] border border-[#DDDDDD] rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-[#DDDDDD] flex flex-wrap items-center justify-between gap-2">
              <span className="section-label">{t('terminal.comparisonTitle')}</span>
              {isDecisionReady ? (
                <span className="font-mono text-[11px] text-[#595959] tabular-nums">
                  {vegName(analysisSnapshot.vegetable, language)} &middot; <Ltr>{analysisSnapshot.lotQuintals}</Ltr> {t('common.perQuintal')}
                </span>
              ) : null}
            </div>

            {!isDecisionReady ? (
              <div className="p-6 text-center space-y-1.5">
                <p className="text-sm font-medium text-[#1A1A1A]">{t('terminal.noReport')}</p>
                <p className="text-xs text-[#595959]">{t('terminal.noReportSub')}</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="sticky-first-col w-full min-w-[680px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#DDDDDD] bg-[#EAF6FD] text-[10px] font-mono uppercase tracking-wider text-[#595959]">
                      <th className="py-2.5 px-3 font-semibold">{t('terminal.mandi')}</th>
                      <th className="py-2.5 px-3 font-semibold text-right">{t('compare.rangePerQuintal')}</th>
                      <th className="py-2.5 px-3 font-semibold text-right">{t('compare.modalPerQuintal')}</th>
                      <th className="py-2.5 px-3 font-semibold text-right">{t('compare.changeYesterday')}</th>
                      <th className="py-2.5 px-3 font-semibold text-right">{t('terminal.logistics')}</th>
                      <th className="py-2.5 px-3 font-semibold text-right">{t('terminal.netLot')}</th>
                      <th className="py-2.5 px-3 font-semibold text-right">{t('terminal.gain')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDDDDD] font-mono text-xs tabular-nums">
                    {analysisSnapshot.rows.map((row, rowIndex) => {
                      const isUp = row.changePct > 0.04
                      const isDown = row.changePct < -0.04
                      return (
                        <tr
                          key={row.id}
                          style={{ animationDelay: `${rowIndex * 70}ms` }}
                          className={`report-row ${
                            row.isBest
                              ? 'bg-[#EAF6FD] border-s-4 border-s-[#147CBD]'
                              : 'bg-[#FFFFFF] hover:bg-[#EAF6FD]'
                          }`}
                        >
                          <td className="py-3 px-3 font-sans">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-semibold text-[#1A1A1A] text-sm">
                                {mandiName(row.mandi, language, t)}
                              </span>
                              {row.isBest ? (
                                <span className="px-1.5 py-0.5 rounded-full bg-[#147CBD] text-white font-mono text-[10px] font-semibold uppercase tracking-wider">
                                  {t('compare.highestBadge')}
                                </span>
                              ) : null}
                            </div>
                            <span className="block text-[11px] text-[#595959]">
                              <Ltr>{row.distanceKm} km</Ltr>
                              {row.durationMin ? (
                                <> &middot; {t('transport.duration', { min: row.durationMin })}</>
                              ) : null}
                              {' '}&middot;{' '}
                              {t(
                                row.distanceSource === 'google'
                                  ? 'transport.sourceGoogle'
                                  : row.distanceSource === 'osm'
                                    ? 'transport.sourceOsm'
                                    : 'transport.sourceEstimate',
                              )}
                              {' '}&middot; {t(row.source === 'govt' ? 'board.sourceGovt' : row.isDemo ? 'board.sourceDemo' : 'board.sourceAgent')}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right text-[#1A1A1A] whitespace-nowrap">
                            <Ltr>{formatINR(row.minPrice)}–{formatINR(row.maxPrice)}</Ltr>
                          </td>
                          <td className="py-3 px-3 text-right font-semibold text-[#1A1A1A] whitespace-nowrap">
                            <Ltr>{formatINR(row.modalPrice)}</Ltr>
                          </td>
                          <td
                            className={`py-3 px-3 text-right font-semibold whitespace-nowrap ${
                              isUp ? 'text-[#15803D]' : isDown ? 'text-[#B91C1C]' : 'text-[#595959]'
                            }`}
                          >
                            <Ltr>{isUp ? '▲' : isDown ? '▼' : '–'} {formatChangePct(row.changePct)}</Ltr>
                          </td>
                          <td className="py-3 px-3 text-right text-[#595959] whitespace-nowrap">
                            <Ltr>-{formatINR(row.totalDeductions)}</Ltr>
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-[#1A1A1A] whitespace-nowrap">
                            <Ltr>{formatINR(row.netRealization)}</Ltr>
                          </td>
                          <td
                            className={`py-3 px-3 text-right font-semibold whitespace-nowrap ${
                              row.spreadVsBaseline > 0 ? 'text-[#15803D]' : 'text-[#595959]'
                            }`}
                          >
                            {row.spreadVsBaseline > 0 ? (
                              <Ltr>{formatSignedINR(row.spreadVsBaseline)}</Ltr>
                            ) : (
                              t('terminal.baseline')
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {isDecisionReady ? (
            <div className="bg-[#FFFFFF] border border-[#DDDDDD] rounded-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-[#DDDDDD]">
                <span className="section-label">{t('terminal.costBreakdown')}</span>
              </div>
              <div className="overflow-x-auto">
                <table className="sticky-first-col w-full min-w-[820px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#DDDDDD] bg-[#EAF6FD] text-[10px] font-mono uppercase tracking-wider text-[#595959]">
                      <th className="py-2.5 px-3 font-semibold">{t('terminal.mandi')}</th>
                      <th className="py-2.5 px-3 font-semibold text-right">{t('terminal.gross')}</th>
                      <th className="py-2.5 px-3 font-semibold text-right">{t('terminal.freight')}</th>
                      <th className="py-2.5 px-3 font-semibold text-right">{t('terminal.hamali')}</th>
                      <th className="py-2.5 px-3 font-semibold text-right">{t('terminal.shulk')}</th>
                      <th className="py-2.5 px-3 font-semibold text-right">{t('terminal.commission')}</th>
                      <th className="py-2.5 px-3 font-semibold text-right">{t('terminal.spoilage')}</th>
                      <th className="py-2.5 px-3 font-semibold text-right">{t('terminal.spoilageRisk')}</th>
                      <th className="py-2.5 px-3 font-semibold text-right">{t('terminal.net')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDDDDD] font-mono text-xs tabular-nums">
                    {analysisSnapshot.rows.map((row) => (
                      <tr key={`cost-${row.id}`} className={row.isBest ? 'bg-[#EAF6FD]' : 'bg-[#FFFFFF]'}>
                        <td className="py-3 px-3 font-sans font-semibold text-[#1A1A1A]">{mandiName(row.mandi, language, t)}</td>
                        <td className="py-3 px-3 text-right"><Ltr>{formatINR(row.grossValue)}</Ltr></td>
                        <td className="py-3 px-3 text-right text-[#B91C1C]"><Ltr>-{formatINR(row.freightTotal)}</Ltr></td>
                        <td className="py-3 px-3 text-right text-[#B91C1C]"><Ltr>-{formatINR(row.hamaliTotal)}</Ltr></td>
                        <td className="py-3 px-3 text-right text-[#B91C1C]"><Ltr>-{formatINR(row.shulkTotal)}</Ltr></td>
                        <td className="py-3 px-3 text-right text-[#B91C1C]"><Ltr>-{formatINR(row.commissionTotal)}</Ltr></td>
                        <td className="py-3 px-3 text-right text-[#B91C1C]"><Ltr>-{formatINR(row.spoilageTotal)}</Ltr></td>
                        <td className="py-3 px-3 text-right font-sans">
                          <span className={`inline-flex px-2 py-1 rounded-lg border text-[11px] font-semibold ${row.spoilageRisk === 'high' ? 'border-[#B91C1C] text-[#B91C1C] bg-[#EAF6FD]' : row.spoilageRisk === 'medium' ? 'border-[#93370D] text-[#93370D] bg-[#FFFFFF]' : 'border-[#15803D] text-[#15803D] bg-[#EAF6FD]'}`}>
                            {t(`risk.${row.spoilageRisk}`)} <Ltr>({row.spoilagePct}%)</Ltr>
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-[#1A1A1A]"><Ltr>{formatINR(row.netRealization)}</Ltr></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-[#DDDDDD] p-4 space-y-3">
                <div>
                  <span className="section-label block">{t('terminal.whatIf')}</span>
                  <p className="text-xs text-[#595959] mt-1">{t('terminal.whatIfHint')}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                  <div>
                    <label htmlFor="what-if-mandi" className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      {t('terminal.whatIfMandi')}
                    </label>
                    <select
                      id="what-if-mandi"
                      value={whatIfMandi}
                      onChange={(e) => setWhatIfMandi(e.target.value)}
                      className="w-full min-h-[52px] px-3 rounded-full bg-[#EAF6FD] border border-[#DDDDDD] text-base sm:text-sm font-medium text-[#1A1A1A] focus:outline-none focus:border-[#147CBD] focus:bg-[#FFFFFF]"
                    >
                      {mandis.map((mandi) => (
                        <option key={mandi} value={mandi}>{mandiName(mandi, language, t)}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="what-if-delta" className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      {t('terminal.whatIfDelta')}: <Ltr>{whatIfDelta > 0 ? '+' : ''}{whatIfDelta}</Ltr>
                    </label>
                    <input
                      id="what-if-delta"
                      type="range"
                      min="-500"
                      max="500"
                      step="50"
                      value={whatIfDelta}
                      onChange={(e) => setWhatIfDelta(Number(e.target.value))}
                      aria-valuetext={`${whatIfDelta} rupees per quintal`}
                      className="w-full min-h-[52px] accent-[#147CBD] cursor-pointer touch-pan-y focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD] rounded-full"
                    />
                  </div>
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <label htmlFor="what-if-delta-number" className="sr-only">
                        {t('terminal.whatIfDelta')}
                      </label>
                      <input
                        id="what-if-delta-number"
                        type="number"
                        min="-500"
                        max="500"
                        step="50"
                        value={whatIfDelta}
                        onChange={(e) => setWhatIfDelta(Math.max(-500, Math.min(500, Number(e.target.value) || 0)))}
                        className="w-full min-h-[52px] px-3 rounded-full bg-[#EAF6FD] border border-[#DDDDDD] font-mono text-base sm:text-sm font-semibold text-[#1A1A1A] tabular-nums focus:outline-none focus:border-[#147CBD] focus:bg-[#FFFFFF]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setWhatIfDelta(0)}
                      className="min-h-[48px] px-3 rounded-full border border-[#DDDDDD] bg-[#FFFFFF] hover:bg-[#EAF6FD] text-xs font-semibold text-[#1A1A1A] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
                    >
                      {t('terminal.whatIfReset')}
                    </button>
                  </div>
                </div>
                <p role="status" aria-live="polite" className="text-sm font-semibold text-[#1A1A1A]">
                  {whatIfResult && whatIfResult.best.mandi !== analysisSnapshot.best.mandi
                    ? t('terminal.whatIfChanged', {
                        old: mandiName(analysisSnapshot.best.mandi, language, t),
                        new: mandiName(whatIfResult.best.mandi, language, t),
                      })
                    : t('terminal.whatIfSame', { mandi: mandiName(analysisSnapshot.best.mandi, language, t) })}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="bg-[#FFFFFF] border border-[#DDDDDD] rounded-lg p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="section-label">{t('terminal.history')}</span>
          {decisionHistory.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                setDecisionHistory([])
                saveDecisionHistory([])
              }}
              className="min-h-[48px] px-3 rounded-full border border-[#DDDDDD] text-sm font-semibold text-[#B91C1C] hover:border-[#B91C1C] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
            >
              {t('terminal.historyClear')}
            </button>
          ) : null}
        </div>
        {decisionHistory.length === 0 ? (
          <p className="text-sm text-[#595959] mt-2">{t('terminal.historyEmpty')}</p>
        ) : (
          <ul className="mt-3 divide-y divide-[#DDDDDD] border border-[#DDDDDD] rounded-lg overflow-hidden">
            {decisionHistory.map((item) => (
              <li key={item.id} className="px-3 py-3 flex flex-wrap items-center justify-between gap-2 bg-[#FFFFFF]">
                <span className="text-sm text-[#1A1A1A]">
                  <strong>{vegName(vegetables.find((veg) => veg.id === item.vegetableId) || item.vegetableLabel || item.vegetableId, language)}</strong> · <Ltr>{item.quantity}</Ltr> · {(() => {
                    const origin = DISPATCH_ORIGINS.find((entry) => entry.id === item.originId)
                    if (origin) return [item.originLabel, originName(origin, language, t)].filter(Boolean).join(' · ')
                    const legacy = DISPATCH_ORIGINS.find((entry) => item.originLabel === entry.label || item.originLabel?.endsWith(` · ${entry.label}`))
                    if (legacy) return [item.originLabel.replace(` · ${legacy.label}`, '').replace(legacy.label, ''), originName(legacy, language, t)].filter(Boolean).join(' · ')
                    return item.originLabel
                  })()}
                  <span className="block text-xs text-[#595959]">
                    {mandiName(item.winnerMandi, language, t)} · <Ltr>{formatINR(item.netRealization)}</Ltr> (<Ltr>{formatINR(item.netPerQuintal)}</Ltr> {t('common.perQuintal')})
                  </span>
                </span>
                <time className="font-mono text-[11px] text-[#595959] tabular-nums" dateTime={new Date(item.createdAt).toISOString()}>
                  <Ltr>{formatUpdatedAt(item.createdAt)}</Ltr>
                </time>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
