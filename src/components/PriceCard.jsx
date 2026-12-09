import { useLanguage } from '../i18n/LanguageContext'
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
import Ltr from './Ltr'
import Sparkline from './Sparkline'

export default function PriceCard({ vegetable, entry, onAnalyzeInTerminal }) {
  const { t } = useLanguage()
  const pct = getChangePercent(entry)
  const isUp = pct > 0.04
  const isDown = pct < -0.04
  const isNeutral = !isUp && !isDown

  const history = Array.isArray(entry.history7d) ? entry.history7d : []
  const weekUp = history.length >= 2 ? history[history.length - 1] >= history[0] : !isDown

  const badgeTone = isUp
    ? 'bg-[#F7F8F7] text-[#15803D] border-[#15803D]/30'
    : isDown
      ? 'bg-[#F7F8F7] text-[#B91C1C] border-[#B91C1C]/30'
      : 'bg-[#F7F8F7] text-[#475467] border-[#E4E7EC]'

  return (
    <article className="bg-[#FFFFFF] rounded-[6px] border border-[#E4E7EC] p-4 flex flex-col justify-between transition duration-200 hover:border-[#0B3D2E]/40 hover:-translate-y-px">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-3 min-w-0">
          <div className="px-2 py-1.5 rounded-[4px] bg-[#0B3D2E] text-[#FFD8A8] font-mono text-[11px] font-semibold tracking-wider shrink-0">
            <Ltr>{vegetable.code}</Ltr>
          </div>
          <div className="min-w-0">
            <h3 className="font-serif text-base font-bold tracking-[-0.015em] text-[#101828] leading-tight">
              {vegetable.hindi} <span className="font-sans font-normal text-[#475467] text-sm">/ {vegetable.english}</span>
            </h3>
            <p className="text-xs text-[#475467] mt-1 flex items-center gap-1.5 flex-wrap">
              <span>{vegetable.hindiDevanagari}</span>
              <span aria-hidden="true">&middot;</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#0B3D2E]">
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
          <Ltr>{formatChangePct(pct)}</Ltr>
        </span>
      </div>

      <div className="mt-3 pt-3 border-t border-[#E4E7EC] flex items-center justify-between gap-3">
        <div>
          <span className="section-label block text-[10px]">
            {t('price.todayRange')}
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="font-mono text-xl font-bold tracking-tight text-[#0B3D2E] tabular-nums">
              <Ltr>{formatINR(entry.minPrice)} – {formatINR(entry.maxPrice)}</Ltr>
            </span>
            <span className="text-[11px] font-medium text-[#475467]">{t('common.perQuintal')}</span>
          </div>
          <span className="block text-[11px] text-[#475467] font-mono tabular-nums mt-1">
            {t('price.prevModal')}:{' '}
            <strong className="text-[#101828]">
              {history.length >= 2 ? <><Ltr>{formatINR(history[history.length - 2])}</Ltr> {t('common.perQuintal')}</> : '—'}
            </strong>
          </span>
        </div>

        <div className="text-right shrink-0">
          <span className="section-label block text-[10px] mb-1">
            {t('price.trend7')}
          </span>
          <Sparkline
            data={history}
            isPositive={weekUp}
            isNeutral={isNeutral && weekUp && history[0] === history[history.length - 1]}
          />
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-[#E4E7EC] flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-1.5 min-w-0">
          {entry.isVerified ? (
            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[#15803D] bg-[#F7F8F7] border border-[#15803D]/30 px-1.5 py-0.5 rounded-[4px] shrink-0">
              <ShieldCheckIcon className="w-3 h-3" />
              {t('price.verified')}
            </span>
          ) : (
            <span className="inline-flex items-center font-mono text-[10px] font-medium text-[#475467] bg-[#F7F8F7] border border-[#E4E7EC] px-1.5 py-0.5 rounded-[4px] shrink-0">
              {t('price.agentPost')}
            </span>
          )}
          <span className="text-[#101828] font-medium truncate">{entry.agentName}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {entry.isDemo ? (
            <span className="px-1.5 py-0.5 rounded-[4px] bg-[#FFF1E6] text-[#101828] border border-[#E8590C]/40 font-mono font-semibold text-[10px]">
              DEMO
            </span>
          ) : (
            <span className="px-1.5 py-0.5 rounded-[4px] bg-[#0B3D2E] text-white font-mono font-semibold text-[10px]">
              LIVE
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-[#475467] font-mono tabular-nums">
            <CalendarIcon className="w-3 h-3" />
            <Ltr>{formatDisplayDate(entry.date)}</Ltr>
          </span>
          {onAnalyzeInTerminal ? (
            <button
              type="button"
              onClick={() => onAnalyzeInTerminal(vegetable.id)}
              className="inline-flex items-center gap-0.5 min-h-[48px] px-2 font-mono text-[11px] font-semibold text-[#0B3D2E] hover:text-[#E8590C] cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C] rounded-[4px]"
            >
              <span>{t('board.analyze')}</span>
              <ArrowRightIcon className="w-3 h-3" />
            </button>
          ) : null}
        </div>
      </div>
    </article>
  )
}
