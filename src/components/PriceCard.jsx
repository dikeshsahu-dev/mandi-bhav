import { useLanguage } from '../i18n/LanguageContext'
import { formatChangePct, formatDisplayDate, formatINR, getChangePercent } from '../utils/format'
import {
  ArrowDownRightIcon,
  FlagIcon,
  ShareIcon,
  StarIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  CalendarIcon,
  MapPinIcon,
  MinusIcon,
} from './Icons'
import Ltr from './Ltr'
import QuoteSource from './QuoteSource'
import VegetableIcon from './VegetableIcon'
import { buildPriceShareText, whatsappShareUrl } from '../utils/productTools'
import { getQuoteModal } from '../utils/priceTrust'
import { mandiName, vegName } from '../utils/localizedNames'
import Sparkline from './Sparkline'

export default function PriceCard({
  vegetable,
  entry,
  onAnalyzeInTerminal,
  isFavourite = false,
  onToggleFavourite,
  onReportPrice,
  reportThanks = false,
  highlighted = false,
  highlightLabel = null,
}) {
  const { t, language } = useLanguage()
  const pct = getChangePercent(entry)
  const isUp = pct > 0.04
  const isDown = pct < -0.04
  const isNeutral = !isUp && !isDown

  const history = Array.isArray(entry.history7d) ? entry.history7d : []
  const modalPrice = Math.round(getQuoteModal(entry))
  const rangeSpan = Math.max(1, entry.maxPrice - entry.minPrice)
  const modalPct = Math.min(100, Math.max(0, ((modalPrice - entry.minPrice) / rangeSpan) * 100))
  const weekUp = history.length >= 2 ? history[history.length - 1] >= history[0] : !isDown

  const badgeTone = isUp
    ? 'bg-[#EAF6FD] text-[#15803D] border-[#15803D]/30'
    : isDown
      ? 'bg-[#EAF6FD] text-[#B91C1C] border-[#B91C1C]/30'
      : 'bg-[#EAF6FD] text-[#595959] border-[#DDDDDD]'

  return (
    <article className={`bg-[#FFFFFF] rounded-lg border p-3.5 sm:p-4 flex flex-col justify-between transition-colors hover:bg-[#FDFDFD] ${highlighted ? 'border-2 border-[#F7941E] ring-2 ring-[#F7941E]/30' : 'border-[#DDDDDD] border-s-[3px] border-s-[#147CBD]'}`}>
      {highlighted && highlightLabel ? (
        <span className="mb-2 self-start px-2 py-0.5 rounded-full bg-[#F7941E] text-[#1A1A1A] text-[11px] font-bold">
          {highlightLabel}
        </span>
      ) : null}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 sm:gap-3 min-w-0 flex-1">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg border border-[#DDDDDD] bg-[#EAF6FD] flex items-center justify-center shrink-0">
            <VegetableIcon vegetable={vegetable} className="w-7 h-7 sm:w-8 sm:h-8" />
          </div>
          <div className="min-w-0">
            <h3 className="font-serif text-base font-bold tracking-[-0.015em] text-[#1A1A1A] leading-tight">
              {vegName(vegetable, language)}
            </h3>
            <p className="text-xs text-[#595959] mt-1 flex items-center gap-1.5 flex-wrap">
              <span data-latin className="font-mono font-semibold tracking-wider text-[#595959]">
                <Ltr>{vegetable.code}</Ltr>
              </span>
              <span aria-hidden="true">&middot;</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#1A1A1A]">
                <MapPinIcon className="w-3 h-3" />
                {mandiName(entry.mandi, language, t)}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row items-end sm:items-center gap-1 shrink-0">
        {onToggleFavourite ? (
          <button
            type="button"
            onClick={() => onToggleFavourite(vegetable.id, entry.mandi)}
            aria-pressed={isFavourite}
            aria-label={t(isFavourite ? 'fav.remove' : 'fav.add')}
            title={t(isFavourite ? 'fav.remove' : 'fav.add')}
            className="min-w-[48px] min-h-[48px] inline-flex items-center justify-center rounded-full border border-[#DDDDDD] bg-[#FFFFFF] text-[#1A1A1A] hover:border-[#147CBD] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
          >
            <StarIcon className="w-5 h-5" filled={isFavourite} />
          </button>
        ) : null}
        <span
          className={`inline-flex items-center gap-0.5 px-2 py-1 rounded-lg border font-mono text-xs font-semibold tabular-nums shrink-0 ${badgeTone}`}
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
      </div>

      <div className="mt-3 pt-3 border-t border-[#DDDDDD] grid grid-cols-1 min-[430px]:grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <span className="section-label block text-[10px]">
            {t('price.todayRange')}
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="font-mono text-lg sm:text-xl font-bold tracking-tight text-[#1A1A1A] tabular-nums whitespace-nowrap">
              <Ltr>{formatINR(entry.minPrice)} – {formatINR(entry.maxPrice)}</Ltr>
            </span>
            <span className="text-[11px] font-medium text-[#595959]">{t('common.perQuintal')}</span>
          </div>
          <span className="block text-[11px] text-[#595959] font-mono tabular-nums mt-1">
            {t('price.prevModal')}:{' '}
            <strong className="text-[#1A1A1A]">
              {history.length >= 2 ? <><Ltr>{formatINR(history[history.length - 2])}</Ltr> {t('common.perQuintal')}</> : '—'}
            </strong>
          </span>
          <div className="mt-2.5 w-full" aria-hidden="true">
            <div className="relative h-[6px] rounded bg-[#D6EEFA]">
              <div
                className="absolute inset-y-0 start-0 rounded bg-[#147CBD]/25"
                style={{ width: `${modalPct}%` }}
              />
              <div
                className="absolute top-1/2 w-[10px] h-[10px] bg-[#147CBD] border-2 border-white"
                style={{ insetInlineStart: `calc(${modalPct}% - 5px)`, transform: 'translateY(-50%) rotate(45deg)' }}
              />
            </div>
            <div className="flex justify-between font-mono text-[10px] text-[#595959] tabular-nums mt-1">
              <Ltr>{formatINR(entry.minPrice)}</Ltr>
              <span className="font-bold text-[#1A1A1A]"><Ltr>{formatINR(modalPrice)}</Ltr></span>
              <Ltr>{formatINR(entry.maxPrice)}</Ltr>
            </div>
          </div>
        </div>

        <div className="text-left min-[430px]:text-right shrink-0 flex min-[430px]:block items-center justify-between gap-3">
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

      {entry.sourceUnit ? (
        <p className="mt-2 text-[11px] font-medium text-[#595959]">
          {t('price.postedInUnit', {
            amount: `\u2066${formatINR(entry.sourceUnit.enteredModal)}\u2069`,
            unit: t(`unit.${entry.sourceUnit.unit}`),
          })}
        </p>
      ) : null}

      <div className="mt-3 pt-2.5 border-t border-[#DDDDDD] flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2 text-[11px]">
        <QuoteSource entry={entry} />

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 w-full sm:w-auto">
          <span className={`px-1.5 py-0.5 rounded-full border font-mono font-semibold text-[10px] ${entry.source === 'govt' ? 'bg-[#147CBD] text-white border-[#0B5F94]' : entry.isDemo ? 'bg-[#FFFFFF] text-[#595959] border-[#DDDDDD]' : 'bg-[#EAF6FD] text-[#1A1A1A] border-[#5B9CC4]/40'}`}>
            {t(entry.source === 'govt' ? 'board.sourceGovt' : entry.isDemo ? 'board.sourceDemo' : 'board.sourceAgent')}
          </span>
          <span className="inline-flex items-center gap-1 text-[#595959] font-mono tabular-nums">
            <CalendarIcon className="w-3 h-3" />
            <Ltr>{formatDisplayDate(entry.date)}</Ltr>
          </span>
          <a
            href={whatsappShareUrl(buildPriceShareText({ vegetable, entry, language, t }))}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('board.shareWhatsApp')}
            title={t('board.shareWhatsApp')}
            className="min-w-[48px] min-h-[48px] inline-flex items-center justify-center rounded-full border border-[#DDDDDD] text-[#1A1A1A] hover:border-[#147CBD] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
          >
            <ShareIcon className="w-4 h-4" />
          </a>
          {onReportPrice ? (
            <button
              type="button"
              onClick={() => onReportPrice(entry)}
              aria-label={t('board.reportPrice')}
              title={t('board.reportPrice')}
              className="min-w-[48px] min-h-[48px] inline-flex items-center justify-center rounded-full border border-[#DDDDDD] text-[#595959] hover:border-[#B91C1C] hover:text-[#B91C1C] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
            >
              <FlagIcon className="w-4 h-4" />
            </button>
          ) : null}
          {onAnalyzeInTerminal ? (
            <button
              type="button"
              onClick={() => onAnalyzeInTerminal(vegetable.id)}
              className="ms-auto sm:ms-0 inline-flex items-center justify-center gap-0.5 min-h-[48px] px-3 border border-[#5B9CC4]/40 sm:border-0 rounded-full font-mono text-[12px] font-semibold text-[#1A1A1A] hover:underline cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
            >
              <span>{t('board.analyze')}</span>
              <ArrowRightIcon className="w-3 h-3" />
            </button>
          ) : null}
        </div>
      </div>
      {reportThanks ? (
        <p role="status" aria-live="polite" className="mt-2 text-[11px] font-medium text-[#595959]">
          {t('board.reportThanks')}
        </p>
      ) : null}
    </article>
  )
}
