import { useEffect, useMemo, useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { formatChangePct } from '../utils/format'
import { buildSabjiIndex, getIstMarketStatus } from '../utils/marketIndex'
import Ltr from './Ltr'
import Sparkline from './Sparkline'
import { mandiName, vegName } from '../utils/localizedNames'

function TopMover({ title, item, tone }) {
  const { language } = useLanguage()
  return (
    <div className="min-w-0">
      <span className="section-label block text-[10px]">{title}</span>
      {item ? (
        <p className="mt-1 flex items-center justify-between gap-2 text-xs">
          <span className="truncate font-medium text-[#1A1A1A]">
            {vegName(item.vegetable, language)}
          </span>
          <span className={`font-mono font-semibold tabular-nums ${tone}`}>
            <Ltr>{formatChangePct(item.changePct)}</Ltr>
          </span>
        </p>
      ) : (
        <p className="mt-1 text-xs font-medium text-[#1A1A1A]">—</p>
      )}
    </div>
  )
}

export default function MarketStrip({ quotes, selectedMandi = 'All' }) {
  const { t, language } = useLanguage()
  const [status, setStatus] = useState(() => getIstMarketStatus())
  const index = useMemo(() => buildSabjiIndex(quotes, selectedMandi), [quotes, selectedMandi])
  const scopeLabel = selectedMandi === 'All' ? t('market.allChhattisgarh') : mandiName(selectedMandi, language, t)
  const isUp = index.changePct >= 0

  useEffect(() => {
    const timer = window.setInterval(() => setStatus(getIstMarketStatus()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <section
      aria-label={t('market.index')}
      className="bg-[#EAF6FD] border border-[#5B9CC4] border-t-[3px] border-t-[#147CBD] rounded-lg px-3.5 sm:px-4 py-4"
    >
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-4 sm:gap-4 items-center">
        <div className="min-w-0">
          <span className="section-label block">{t('market.index')} · {scopeLabel}</span>
          <div className="mt-1 flex flex-wrap items-baseline gap-2">
            <span className="font-mono text-3xl sm:text-4xl font-bold tabular-nums text-[#0B5F94] leading-none">
              <Ltr>{index.indexPoints.toLocaleString('en-IN')}</Ltr>
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wide text-[#1A1A1A]">
              {t('market.points')}
            </span>
            <span
              className={`font-mono text-base font-bold tabular-nums ${
                isUp ? 'text-[#15803D]' : 'text-[#B91C1C]'
              }`}
            >
              <Ltr>
                {isUp ? '▲' : '▼'} {formatChangePct(index.changePct)} (
                {index.pointsChange > 0 ? '+' : ''}
                {index.pointsChange.toLocaleString('en-IN')})
              </Ltr>
            </span>
          </div>
          <p className="text-[11px] font-semibold text-[#1A1A1A] mt-1">
            {t('market.overallGrowth')} · <span className="text-[#15803D]">▲ {t('market.gainersCount', { count: index.gainersCount })}</span>
            {' · '}<span className="text-[#B91C1C]">▼ {t('market.losersCount', { count: index.losersCount })}</span>
          </p>
        </div>

        <div className="justify-self-end sm:justify-self-center" aria-hidden="true">
          <Sparkline data={index.history} isPositive={isUp} formatValue={(value) => Math.round(value).toLocaleString('en-IN')} />
        </div>

        <div className="col-span-2 lg:col-span-1 grid grid-cols-2 gap-0 min-w-0 divide-x divide-[#5B9CC4]/30 [&>*]:px-3 [&>*:first-child]:ps-0">
          <TopMover title={t('market.topGainer')} item={index.topGainer} tone="text-[#15803D]" />
          <TopMover title={t('market.topLoser')} item={index.topLoser} tone="text-[#B91C1C]" />
        </div>

        <div className="col-span-2 lg:col-span-1 min-w-0 lg:text-right flex flex-wrap items-center gap-x-3 gap-y-1 lg:block">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${
              status.isOpen
                ? 'border-[#15803D] text-[#15803D] bg-[#FFFFFF]'
                : 'border-[#B91C1C] text-[#B91C1C] bg-[#FFFFFF]'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${status.isOpen ? 'bg-[#15803D]' : 'bg-[#B91C1C]'}`}
              aria-hidden="true"
            />
            {t(status.isOpen ? 'market.open' : 'market.closed')}
          </span>
          <p className="font-mono text-xs tabular-nums text-[#1A1A1A] mt-1.5 whitespace-nowrap">
            <span aria-hidden="true">
              <Ltr>{t('market.istTime', { time: status.timeLabelWithSeconds })}</Ltr>
            </span>
            <span className="sr-only">
              {t('market.istTime', { time: status.timeLabel })}
            </span>
          </p>
        </div>
      </div>
    </section>
  )
}
