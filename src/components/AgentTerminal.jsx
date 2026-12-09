import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { DISPATCH_ORIGINS, MANDI_DETAILS, VEGETABLES } from '../data/seedData'
import { useCountUp } from '../hooks/useCountUp'
import { analyzeMandiLot } from '../utils/agentEngine'
import { formatChangePct, formatINR, formatSignedINR } from '../utils/format'
import {
  CheckIcon,
  MapPinIcon,
  PlayIcon,
  RotateCcwIcon,
  ShieldCheckIcon,
  TerminalIcon,
} from './Icons'

const LOT_PRESETS = [10, 25, 50, 100]

export default function AgentTerminal({
  quotes,
  selectedVegId,
  onSelectVegId,
  onOpenBoardForVeg,
}) {
  const [lotQuintals, setLotQuintals] = useState(25)
  const [originId, setOriginId] = useState(DISPATCH_ORIGINS[0].id)
  const [visibleStepsCount, setVisibleStepsCount] = useState(0)
  const [status, setStatus] = useState('idle') // 'idle' | 'running' | 'complete'
  const [analysisSnapshot, setAnalysisSnapshot] = useState(null)

  const timersRef = useRef([])
  const lotQuintalsRef = useRef(lotQuintals)
  const originIdRef = useRef(originId)

  lotQuintalsRef.current = lotQuintals
  originIdRef.current = originId

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }, [])

  const runAgent = useCallback(
    (vegIdToRun, qtyToRun, originToRun) => {
      clearTimers()
      const result = analyzeMandiLot({
        quotes,
        vegetableId: vegIdToRun,
        lotQuintals: qtyToRun,
        originId: originToRun,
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
        }, 120 + idx * 170)
        timersRef.current.push(timerId)
      })
    },
    [clearTimers, quotes],
  )

  useEffect(() => {
    runAgent(selectedVegId, lotQuintalsRef.current, originIdRef.current)
    return () => clearTimers()
  }, [selectedVegId, quotes, runAgent, clearTimers])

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

  const isDecisionReady = status === 'complete' && Boolean(analysisSnapshot)
  const displayedProfitGain = useCountUp(
    analysisSnapshot?.profitGain || 0,
    600,
    isDecisionReady,
  )
  const displayedNetRealization = useCountUp(
    analysisSnapshot?.best?.netRealization || 0,
    650,
    isDecisionReady,
  )

  const visibleLogs = useMemo(() => {
    if (!analysisSnapshot) return []
    return analysisSnapshot.steps.slice(0, visibleStepsCount)
  }, [analysisSnapshot, visibleStepsCount])

  const bestMeta = analysisSnapshot?.best
    ? MANDI_DETAILS[analysisSnapshot.best.mandi]
    : null

  return (
    <section aria-label="Mandi Agent Trading Terminal" className="space-y-4">
      {/* Control / Dispatch Bar */}
      <form
        onSubmit={handleRunClick}
        className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-[6px] p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#E5DFD3]">
          <div>
            <span className="section-label block">AGENT DISPATCH · मंडी एजेंट नियंत्रण</span>
            <p className="text-xs text-[#78716C] mt-0.5">
              Evaluate wholesale rates per quintal, route freight, and mandi shulk across Bhilai, Raipur &amp; Durg
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-[#78716C] tabular-nums">
              Fee: 1.5% shulk + ₹25 per quintal hamali
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-4">
            <label
              htmlFor="terminal-veg-select"
              className="block text-xs font-medium text-[#1C1917] mb-1"
            >
              Commodity (Sabji)
            </label>
            <select
              id="terminal-veg-select"
              value={selectedVegId}
              onChange={(e) => onSelectVegId(e.target.value)}
              className="w-full h-10 px-3 rounded-[4px] bg-[#FAF7F0] border border-[#E5DFD3] text-sm font-medium text-[#1C1917] focus:outline-none focus:border-[#14532D] focus:bg-[#FFFFFF]"
            >
              {VEGETABLES.map((veg) => (
                <option key={veg.id} value={veg.id}>
                  {veg.code} — {veg.hindi} / {veg.english} ({veg.hindiDevanagari})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="terminal-lot-input"
                className="text-xs font-medium text-[#1C1917]"
              >
                Lot Volume (Quintals)
              </label>
              <div className="flex items-center gap-1">
                    {LOT_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setLotQuintals(preset)
                      runAgent(selectedVegId, preset, originId)
                    }}
                    className={`px-1.5 py-0.5 rounded-[4px] font-mono text-[10px] border cursor-pointer transition-colors ${
                      Number(lotQuintals) === preset
                        ? 'bg-[#14532D] text-white border-[#14532D]'
                        : 'bg-[#FAF7F0] text-[#78716C] border-[#E5DFD3] hover:text-[#1C1917]'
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
              onChange={(e) => setLotQuintals(Math.max(1, Math.min(500, Number(e.target.value) || 1)))}
              className="w-full h-10 px-3 rounded-[4px] bg-[#FAF7F0] border border-[#E5DFD3] font-mono text-sm font-semibold text-[#1C1917] tabular-nums focus:outline-none focus:border-[#14532D] focus:bg-[#FFFFFF]"
            />
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="terminal-origin-select"
              className="block text-xs font-medium text-[#1C1917] mb-1"
            >
              Dispatch Origin
            </label>
            <select
              id="terminal-origin-select"
              value={originId}
              onChange={(e) => {
                const nextOrigin = e.target.value
                setOriginId(nextOrigin)
                runAgent(selectedVegId, lotQuintals, nextOrigin)
              }}
              className="w-full h-10 px-3 rounded-[4px] bg-[#FAF7F0] border border-[#E5DFD3] text-sm font-medium text-[#1C1917] focus:outline-none focus:border-[#14532D] focus:bg-[#FFFFFF]"
            >
              {DISPATCH_ORIGINS.map((origin) => (
                <option key={origin.id} value={origin.id}>
                  {origin.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 flex items-center gap-2">
            <button
              type="submit"
              className="flex-1 h-10 px-3 rounded-[6px] bg-[#14532D] hover:bg-[#0F3F22] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#14532D] focus:ring-offset-2 focus:ring-offset-[#FFFFFF]"
            >
              <PlayIcon className="w-3.5 h-3.5" />
              <span>Run Agent</span>
            </button>
            <button
              type="button"
              onClick={handleClear}
              title="Clear terminal output"
              aria-label="Clear terminal output"
              className="h-10 px-2.5 rounded-[6px] border border-[#E5DFD3] bg-[#FFFFFF] hover:bg-[#FAF7F0] text-[#78716C] hover:text-[#1C1917] inline-flex items-center justify-center transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#14532D]"
            >
              <RotateCcwIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </form>

      {/* Main Structured 12-Col Terminal Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* CENTERPIECE: Dark Terminal Agent Log (#1C1917) */}
        <div className="lg:col-span-5 bg-[#1C1917] border border-[#1C1917] rounded-[6px] flex flex-col min-h-[380px]">
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TerminalIcon className="w-4 h-4 text-[#D97706]" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-white">
                AGENT LOG
              </span>
            </div>
            <div className="flex items-center gap-2 font-mono text-[11px]">
              <span className="text-[#A8A29E] tabular-nums">
                {analysisSnapshot ? `${visibleLogs.length}/${analysisSnapshot.steps.length} STEPS` : '0/0 STEPS'}
              </span>
              <span
                className={`px-2 py-0.5 rounded-[4px] border text-[10px] font-semibold uppercase tracking-wider ${
                  status === 'running'
                    ? 'border-[#D97706] text-[#FBBF24]'
                    : status === 'complete'
                      ? 'border-[#15803D] bg-[#15803D] text-white'
                      : 'border-white/20 text-[#A8A29E]'
                }`}
              >
                {status === 'running' ? 'RUNNING' : status === 'complete' ? 'COMPLETE' : 'IDLE'}
              </span>
            </div>
          </div>

          <div
            className="flex-1 p-4 font-mono text-[12px] leading-relaxed overflow-y-auto space-y-2.5"
            aria-live="polite"
          >
            {visibleLogs.length === 0 ? (
              <div className="h-full flex flex-col justify-center text-left py-8 px-2 border border-dashed border-white/15 rounded-[4px]">
                <p className="text-xs font-semibold text-white">
                  Mandi Agent terminal is standing by.
                </p>
                <p className="text-[11px] text-[#A8A29E] mt-1.5 leading-relaxed">
                  Select a vegetable, set quintal volume and dispatch origin above, then click{' '}
                  <span className="text-[#FBBF24]">Run Agent</span> to stream live quote lookups,
                  transport cost calculations, and arbitrage ranking.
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
                    <span className="text-[#78716C] text-[11px] tabular-nums shrink-0 pt-0.5">
                      [{line.time}]
                    </span>
                    <div className="min-w-0 flex-1">
                      {isTool ? (
                        <div className="flex items-start gap-1.5">
                          <span className="px-1.5 py-0.5 rounded-[4px] bg-[#D97706]/20 border border-[#D97706]/60 text-[#FBBF24] text-[10px] font-semibold shrink-0">
                            {line.tag}
                          </span>
                          <span className="text-[#FDE68A] break-words">{line.text}</span>
                        </div>
                      ) : isSuccess ? (
                        <div className="flex items-start gap-1.5">
                          <span className="inline-flex items-center justify-center w-4 h-4 rounded-[4px] bg-[#15803D] text-white shrink-0 mt-0.5">
                            <CheckIcon className="w-3 h-3" />
                          </span>
                          <span className="text-white/95 break-words">{line.text}</span>
                        </div>
                      ) : (
                        <div className="flex items-start gap-1.5">
                          <span className="px-1.5 py-0.5 rounded-[4px] border border-white/20 text-[#A8A29E] text-[10px] font-semibold shrink-0">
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

          <div className="px-4 py-2.5 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-[#A8A29E]">
            <span>sabji-sensex@mandi-agent:~$</span>
            <span className="tabular-nums">
              {analysisSnapshot
                ? `Unit: ₹ per quintal · ${analysisSnapshot.lotQuintals} quintals`
                : 'Awaiting dispatch'}
            </span>
          </div>
        </div>

        {/* RIGHT STACK: Decision Report + Financial Comparison Table */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* DECISION REPORT (Editorial Summary Block) */}
          <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-[6px] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5DFD3]">
              <span className="section-label">DECISION REPORT · निर्णय रिपोर्ट</span>
              {analysisSnapshot ? (
                <span className="font-mono text-[11px] text-[#78716C] tabular-nums">
                  {analysisSnapshot.vegetable.code} &middot; {analysisSnapshot.lotQuintals} QUINTALS &middot; {analysisSnapshot.origin.label.toUpperCase()}
                </span>
              ) : null}
            </div>

            {!isDecisionReady ? (
              <div className="py-6 space-y-2">
                <h2 className="font-serif text-xl font-bold tracking-[-0.02em] text-[#1C1917]">
                  {status === 'running'
                    ? 'Calculating optimal mandi allocation...'
                    : 'No Decision Report generated yet'}
                </h2>
                <p className="text-sm text-[#78716C] leading-relaxed">
                  {status === 'running'
                    ? 'Evaluating live wholesale spreads per quintal and deducting route freight and mandi shulk.'
                    : 'Run the Mandi Agent to compare Bhilai, Raipur, and Durg quotes and receive a net realization recommendation.'}
                </p>
              </div>
            ) : (
              <div className="pt-4 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] bg-[#FEF3C7] border border-[#D97706] text-[#1C1917] font-mono text-[10px] font-semibold uppercase tracking-wider mb-2">
                      <span>RECOMMENDED MANDI</span>
                    </div>
                    <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#14532D] leading-tight">
                      Sell at {analysisSnapshot.best.mandi} Mandi
                    </h2>
                    <p className="text-xs text-[#78716C] mt-1 flex items-center gap-1.5 flex-wrap">
                      <MapPinIcon className="w-3.5 h-3.5 text-[#14532D]" />
                      <span>
                        {bestMeta ? `${bestMeta.market} · ${bestMeta.hindi}` : analysisSnapshot.best.mandi}
                      </span>
                    </p>
                  </div>

                  <div className="sm:text-right border-t sm:border-t-0 sm:border-l border-[#E5DFD3] pt-3 sm:pt-0 sm:pl-5 shrink-0">
                    <span className="section-label block">NET PROFIT ADVANTAGE</span>
                    <div className="font-mono text-3xl sm:text-4xl font-bold text-[#15803D] tabular-nums tracking-tight mt-0.5">
                      {formatSignedINR(displayedProfitGain)}
                    </div>
                    <span className="font-mono text-[11px] text-[#78716C] tabular-nums block mt-0.5">
                      Net Total: {formatINR(displayedNetRealization)} ({formatINR(analysisSnapshot.best.netPerQuintal)} per quintal)
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E5DFD3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-sm text-[#1C1917] leading-relaxed">
                    {analysisSnapshot.reasoning}
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#78716C] border-t border-[#E5DFD3]">
                  <span className="inline-flex items-center gap-1.5">
                    {analysisSnapshot.best.isVerified ? (
                      <ShieldCheckIcon className="w-3.5 h-3.5 text-[#15803D]" />
                    ) : null}
                    <span>
                      Quote by <strong className="text-[#1C1917]">{analysisSnapshot.best.agentName}</strong> ({analysisSnapshot.best.verifiedIdLabel})
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenBoardForVeg(analysisSnapshot.vegetable.hindi)}
                    className="font-mono text-[11px] font-semibold text-[#14532D] hover:underline cursor-pointer"
                  >
                    Inspect {analysisSnapshot.vegetable.code} in Aaj ke Bhav &rarr;
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* MANDI COMPARISON (Financial Table) */}
          <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-[6px] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E5DFD3] flex flex-wrap items-center justify-between gap-2">
              <span className="section-label">MANDI COMPARISON · मंडी तुलना (PER QUINTAL)</span>
              {isDecisionReady ? (
                <span className="font-mono text-[11px] text-[#78716C] tabular-nums">
                  {analysisSnapshot.vegetable.hindi} &middot; {analysisSnapshot.lotQuintals} quintals
                </span>
              ) : null}
            </div>

            {!isDecisionReady ? (
              <div className="p-6 text-center space-y-1.5">
                <p className="text-sm font-medium text-[#1C1917]">
                  Comparison table awaiting agent run
                </p>
                <p className="text-xs text-[#78716C]">
                  Click <strong className="text-[#14532D]">Run Agent</strong> to compare wholesale price ranges, 7-day movement, freight deductions, and net realization across all 3 mandis.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#E5DFD3] bg-[#FAF7F0] text-[10px] font-mono uppercase tracking-wider text-[#78716C]">
                      <th className="py-2.5 px-3 font-semibold">Mandi</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Range (₹ per quintal)</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Modal (₹ per quintal)</th>
                      <th className="py-2.5 px-3 font-semibold text-right">7d Chg</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Logistics</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Net Lot</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Gain</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5DFD3] font-mono text-xs tabular-nums">
                    {analysisSnapshot.rows.map((row) => {
                      const isUp = row.changePct > 0.04
                      const isDown = row.changePct < -0.04
                      return (
                        <tr
                          key={row.id}
                          className={
                            row.isBest
                              ? 'bg-[#FEF3C7] border-l-4 border-l-[#D97706]'
                              : 'bg-[#FFFFFF] hover:bg-[#FAF7F0]'
                          }
                        >
                          <td className="py-3 px-3 font-sans">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-semibold text-[#1C1917] text-sm">
                                {row.mandi}
                              </span>
                              {row.isBest ? (
                                <span className="px-1.5 py-0.5 rounded-[4px] bg-[#D97706] text-white font-mono text-[10px] font-semibold uppercase tracking-wider">
                                  BEST
                                </span>
                              ) : null}
                            </div>
                            <span className="block text-[11px] text-[#78716C]">
                              {row.distanceKm} km &middot; {row.isDemo ? 'DEMO' : 'LIVE'}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right text-[#1C1917] whitespace-nowrap">
                            {formatINR(row.minPrice)}–{formatINR(row.maxPrice)}
                          </td>
                          <td className="py-3 px-3 text-right font-semibold text-[#1C1917] whitespace-nowrap">
                            {formatINR(row.modalPrice)}
                          </td>
                          <td
                            className={`py-3 px-3 text-right font-semibold whitespace-nowrap ${
                              isUp ? 'text-[#15803D]' : isDown ? 'text-[#B91C1C]' : 'text-[#78716C]'
                            }`}
                          >
                            {isUp ? '▲' : isDown ? '▼' : '–'} {formatChangePct(row.changePct)}
                          </td>
                          <td className="py-3 px-3 text-right text-[#78716C] whitespace-nowrap">
                            -{formatINR(row.totalDeductions)}
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-[#14532D] whitespace-nowrap">
                            {formatINR(row.netRealization)}
                          </td>
                          <td
                            className={`py-3 px-3 text-right font-semibold whitespace-nowrap ${
                              row.spreadVsBaseline > 0 ? 'text-[#15803D]' : 'text-[#78716C]'
                            }`}
                          >
                            {row.spreadVsBaseline > 0
                              ? formatSignedINR(row.spreadVsBaseline)
                              : 'Baseline'}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
