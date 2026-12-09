import { formatChangePct, formatDisplayDate, formatINR, getChangePercent } from '../utils/format'
import {
  ArrowDownRightIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  CalendarIcon,
  MapPinIcon,
  MinusIcon,
  ShieldCheckIcon,
} from './Icons'
import Sparkline from './Sparkline'

export default function PriceCard({ vegetable, entry, onAnalyzeInTerminal }) {
  const pct = getChangePercent(entry)
  const isUp = pct > 0.04
  const isDown = pct < -0.04
  const isNeutral = !isUp && !isDown

  const history = Array.isArray(entry.history7d) ? entry.history7d : []
  const weekUp = history.length >= 2 ? history[history.length - 1] >= history[0] : !isDown

  const badgeTone = isUp
    ? 'bg-[#FAF7F0] text-[#15803D] border-[#15803D]/30'
    : isDown
      ? 'bg-[#FAF7F0] text-[#B91C1C] border-[#B91C1C]/30'
      : 'bg-[#FAF7F0] text-[#78716C] border-[#E5DFD3]'

  return (
    <article className="bg-[#FFFFFF] rounded-[6px] border border-[#E5DFD3] p-4 flex flex-col justify-between transition-colors hover:border-[#14532D]/40">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-3 min-w-0">
          <div className="px-2 py-1.5 rounded-[4px] bg-[#14532D] text-[#FDE68A] font-mono text-[11px] font-semibold tracking-wider shrink-0">
            {vegetable.code}
          </div>
          <div className="min-w-0">
            <h3 className="font-serif text-base font-bold tracking-[-0.015em] text-[#1C1917] leading-tight">
              {vegetable.hindi} <span className="font-sans font-normal text-[#78716C] text-sm">/ {vegetable.english}</span>
            </h3>
            <p className="text-xs text-[#78716C] mt-1 flex items-center gap-1.5 flex-wrap">
              <span>{vegetable.hindiDevanagari}</span>
              <span aria-hidden="true">&middot;</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#14532D]">
                <MapPinIcon className="w-3 h-3" />
                {entry.mandi}
              </span>
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-0.5 px-2 py-1 rounded-[4px] border font-mono text-xs font-semibold tabular-nums shrink-0 ${badgeTone}`}
        >
          {isUp ? (
            <ArrowUpRightIcon className="w-3.5 h-3.5" />
          ) : isDown ? (
            <ArrowDownRightIcon className="w-3.5 h-3.5" />
          ) : (
            <MinusIcon className="w-3.5 h-3.5" />
          )}
          {formatChangePct(pct)}
        </span>
      </div>

      <div className="mt-3 pt-3 border-t border-[#E5DFD3] flex items-center justify-between gap-3">
        <div>
          <span className="section-label block text-[10px]">
            TODAY&apos;S RANGE (PER QUINTAL)
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="font-mono text-xl font-bold tracking-tight text-[#14532D] tabular-nums">
              {formatINR(entry.minPrice)} – {formatINR(entry.maxPrice)}
            </span>
            <span className="text-[11px] font-medium text-[#78716C]">per quintal</span>
          </div>
          <span className="block text-[11px] text-[#78716C] font-mono tabular-nums mt-1">
            Prev modal:{' '}
            <strong className="text-[#1C1917]">
              {history.length >= 2 ? `${formatINR(history[history.length - 2])} per quintal` : '—'}
            </strong>
          </span>
        </div>

        <div className="text-right shrink-0">
          <span className="section-label block text-[10px] mb-1">
            7-DAY TREND
          </span>
          <Sparkline
            data={history}
            isPositive={weekUp}
            isNeutral={isNeutral && weekUp && history[0] === history[history.length - 1]}
          />
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-[#E5DFD3] flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-1.5 min-w-0">
          {entry.isVerified ? (
            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[#15803D] bg-[#FAF7F0] border border-[#15803D]/30 px-1.5 py-0.5 rounded-[4px] shrink-0">
              <ShieldCheckIcon className="w-3 h-3" />
              VERIFIED
            </span>
          ) : (
            <span className="inline-flex items-center font-mono text-[10px] font-medium text-[#78716C] bg-[#FAF7F0] border border-[#E5DFD3] px-1.5 py-0.5 rounded-[4px] shrink-0">
              AGENT POST
            </span>
          )}
          <span className="text-[#1C1917] font-medium truncate">{entry.agentName}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {entry.isDemo ? (
            <span className="px-1.5 py-0.5 rounded-[4px] bg-[#FEF3C7] text-[#1C1917] border border-[#D97706]/40 font-mono font-semibold text-[10px]">
              DEMO
            </span>
          ) : (
            <span className="px-1.5 py-0.5 rounded-[4px] bg-[#14532D] text-white font-mono font-semibold text-[10px]">
              LIVE
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-[#78716C] font-mono tabular-nums">
            <CalendarIcon className="w-3 h-3" />
            {formatDisplayDate(entry.date)}
          </span>
          {onAnalyzeInTerminal ? (
            <button
              type="button"
              onClick={() => onAnalyzeInTerminal(vegetable.id)}
              className="inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold text-[#14532D] hover:text-[#D97706] cursor-pointer transition-colors"
            >
              <span>Analyze</span>
              <ArrowRightIcon className="w-3 h-3" />
            </button>
          ) : null}
        </div>
      </div>
    </article>
  )
}
