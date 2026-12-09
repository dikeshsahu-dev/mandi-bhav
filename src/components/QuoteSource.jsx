import { useLanguage } from '../i18n/LanguageContext'
import { formatUpdatedAt, getStaleLevel } from '../utils/priceTrust'
import { ShieldCheckIcon } from './Icons'
import Ltr from './Ltr'

export default function QuoteSource({ entry, compact = false }) {
  const { t } = useLanguage()
  const staleLevel = getStaleLevel(entry.updatedAt)
  const updatedLabel = formatUpdatedAt(entry.updatedAt)

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5 text-[11px] leading-relaxed">
      <span className="text-[#595959]">{t('price.source')}:</span>
      <span className="inline-flex items-center font-mono text-[10px] font-semibold text-[#1A1A1A] bg-[#EAF6FD] border border-[#5B9CC4]/30 px-1.5 py-0.5 rounded-full">
        {t(entry.source === 'govt' ? 'board.sourceGovt' : entry.isDemo ? 'board.sourceDemo' : 'board.sourceAgent')}
      </span>
      {entry.isVerified ? (
        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[#15803D] bg-[#EAF6FD] border border-[#15803D]/30 px-1.5 py-0.5 rounded-full">
          <ShieldCheckIcon className="w-3 h-3" aria-hidden="true" />
          {t('price.verified')}
        </span>
      ) : (
        <span className="inline-flex items-center font-mono text-[10px] font-medium text-[#595959] bg-[#EAF6FD] border border-[#DDDDDD] px-1.5 py-0.5 rounded-full">
          {t('price.agentPost')}
        </span>
      )}
      <span className="font-medium text-[#1A1A1A]">{entry.agentName}</span>
      {!compact && updatedLabel ? (
        <span className="text-[#595959]">
          {t('price.updated')}{' '}
          <time dateTime={new Date(entry.updatedAt).toISOString()}>
            <Ltr>{updatedLabel}</Ltr>
          </time>
        </span>
      ) : null}
      {staleLevel !== 'fresh' ? (
        <span
          className={`inline-flex items-center px-1.5 py-0.5 rounded-full border font-semibold text-[10px] ${
            staleLevel === 'veryStale'
              ? 'bg-[#B91C1C] border-[#B91C1C] text-white'
              : 'bg-[#FFFFFF] border-[#B91C1C] text-[#B91C1C]'
          }`}
        >
          {t(staleLevel === 'veryStale' ? 'price.veryStale' : 'price.stale')}
        </span>
      ) : null}
    </span>
  )
}
