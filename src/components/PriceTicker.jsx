import { VEGETABLES } from '../data/seedData'
import { useLanguage } from '../i18n/LanguageContext'
import { formatChangePct, formatINR, getChangePercent } from '../utils/format'
import Ltr from './Ltr'
import VegetableIcon from './VegetableIcon'
import { mandiName, vegName } from '../utils/localizedNames'

export default function PriceTicker({ quotes }) {
  const { t, language } = useLanguage()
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
          className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 border-r border-white/15 shrink-0 font-mono"
        >
          <VegetableIcon vegetable={veg} className="w-4 h-4 shrink-0" />
          <span className="text-[11px] font-semibold tracking-wider text-white">
            <Ltr>{veg.code}</Ltr>
          </span>
          <span className="text-[12px] text-white/80 font-sans">
            {vegName(veg, language)} · {mandiName(entry.mandi, language, t)}
          </span>
          <span className="text-[13px] font-medium text-white tabular-nums">
            <Ltr>
              {formatINR(entry.minPrice)}–{formatINR(entry.maxPrice)}
            </Ltr>
            <span className="text-white/70 text-[10px] ms-1">{t('common.perQuintal')}</span>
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
            <Ltr>{isUp ? '▲' : isDown ? '▼' : '–'} {formatChangePct(pct)}</Ltr>
          </span>
        </div>
      )
    })

  return (
    <div
      className="ticker-container bg-[#05182B] text-white border-b border-[#E4E7EC] overflow-hidden select-none"
      aria-label={t('ticker.featuredRates')}
    >
      <div className="flex items-stretch">
        <div className="shrink-0 max-w-[40vw] bg-[#0B2A4A] px-2.5 sm:px-3 py-2 flex items-center gap-2 border-r border-white/15 z-10">
          <span className="w-1.5 h-1.5 rounded-full bg-white" aria-hidden="true" />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white truncate">
            {t('ticker.featuredRates')}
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
