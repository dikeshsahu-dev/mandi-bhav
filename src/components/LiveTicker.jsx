import { VEGETABLES } from '../data/seedData'
import { formatChangePct, formatINR, getChangePercent } from '../utils/format'

export default function LiveTicker({ quotes }) {
  const tickerItems = VEGETABLES.map((veg) => {
    const vegQuotes = quotes
      .filter((q) => q.vegetableId === veg.id)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
    const latest = vegQuotes[0]
    if (!latest) return null
    const pct = getChangePercent(latest)
    return {
      veg,
      entry: latest,
      pct,
    }
  }).filter(Boolean)

  const renderTape = (suffix) =>
    tickerItems.map(({ veg, entry, pct }) => {
      const isUp = pct > 0.04
      const isDown = pct < -0.04
      return (
        <div
          key={`${veg.id}-${suffix}`}
          className="inline-flex items-center gap-2 px-4 py-1.5 border-r border-white/15 shrink-0 font-mono"
        >
          <span className="text-[11px] font-semibold tracking-wider text-[#FBBF24]">
            {veg.code}
          </span>
          <span className="text-[11px] text-white/80 font-sans">
            {veg.hindi}
          </span>
          <span className="text-xs font-medium text-white tabular-nums">
            {formatINR(entry.minPrice)}–{formatINR(entry.maxPrice)}
            <span className="text-white/70 text-[10px] ml-1">per quintal</span>
          </span>
          <span
            className={`text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded-[4px] ${
              isUp
                ? 'bg-[#FFFFFF] text-[#15803D]'
                : isDown
                  ? 'bg-[#FFFFFF] text-[#B91C1C]'
                  : 'text-white/70'
            }`}
          >
            {isUp ? '▲' : isDown ? '▼' : '–'} {formatChangePct(pct)}
          </span>
        </div>
      )
    })

  return (
    <div
      className="ticker-container bg-[#0B331B] text-white border-b border-[#E5DFD3] overflow-hidden select-none"
      aria-label="Live market price ticker"
    >
      <div className="flex items-stretch">
        <div className="shrink-0 bg-[#14532D] px-3 py-1.5 flex items-center gap-2 border-r border-white/15 z-10">
          <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" aria-hidden="true" />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FDE68A]">
            LIVE BHAV · PER QUINTAL
          </span>
        </div>
        <div className="overflow-hidden flex-1">
          <div className="ticker-track">
            {renderTape('a')}
            {renderTape('b')}
          </div>
        </div>
      </div>
    </div>
  )
}
