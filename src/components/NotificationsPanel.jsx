import { useLanguage } from '../i18n/LanguageContext'
import { CloseIcon } from './Icons'
import Ltr from './Ltr'
import VegetableIcon from './VegetableIcon'
import { vegName } from '../utils/localizedNames'

function timeAgo(createdAt, language) {
  const diffMs = Date.now() - createdAt
  const minutes = Math.round(diffMs / 60000)
  try {
    const formatter = new Intl.RelativeTimeFormat(language, { numeric: 'auto' })
    if (Math.abs(minutes) < 60) return formatter.format(-minutes, 'minute')
    const hours = Math.round(minutes / 60)
    if (Math.abs(hours) < 24) return formatter.format(-hours, 'hour')
    return formatter.format(-Math.round(hours / 24), 'day')
  } catch {
    return new Date(createdAt).toLocaleString()
  }
}

export default function NotificationsPanel({ requests, onClose, onPostPrice, onMarkSeen }) {
  const { t, language } = useLanguage()

  return (
    <div
      role="dialog"
      aria-label={t('notif.title')}
      className="fixed inset-x-3 top-[calc(12px+env(safe-area-inset-top,0px))] sm:inset-x-auto sm:top-20 sm:right-5 sm:w-[420px] max-h-[calc(100dvh-24px)] overflow-y-auto overscroll-contain z-50 bg-[#FFFFFF] border border-[#E5E0D5] rounded-[3px] shadow-[0_8px_30px_rgba(16,24,40,0.18)]"
    >
      <div className="bg-[#111827] text-white px-4 py-3 flex items-center justify-between gap-2">
        <span className="font-semibold text-sm">{t('notif.title')}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('post.cancel')}
          className="min-w-[48px] min-h-[48px] inline-flex items-center justify-center rounded-[4px] text-white/85 hover:text-white hover:bg-[#1F2937] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
        >
          <CloseIcon className="w-4 h-4" />
        </button>
      </div>

      <div className="max-h-[65vh] overflow-y-auto p-3 space-y-2">
        {requests.length === 0 ? (
          <p className="text-sm text-[#57534E] text-center py-6">{t('notif.empty')}</p>
        ) : (
          requests.map((request) => (
            <article
              key={request.id}
              className={`rounded-[3px] border px-3 py-3 ${
                request.seen
                  ? 'border-[#E5E0D5] bg-[#FFFFFF]'
                  : 'border-[#111827] bg-[#FEF3C7]'
              }`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-serif text-base font-bold text-[#111827] flex items-center gap-2">
                  <VegetableIcon
                    name={request.vegetableEnglish || request.vegetableHindi}
                    className="w-7 h-7 shrink-0"
                  />
                  <span>
                  {vegName(request, language)}
                  </span>
                </h3>
                <span className="text-[11px] text-[#57534E]">
                  {timeAgo(request.createdAt, language)}
                </span>
              </div>
              <p className="text-sm text-[#111827] mt-1">
                <span className="font-mono font-bold tabular-nums">
                  <Ltr>{request.quantity}</Ltr>
                </span>{' '}
                {t(`unit.${request.unit}`)} · {request.place}
                {request.farmerName ? ` · ${request.farmerName}` : ''}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onPostPrice(request)}
                  className="min-h-[48px] px-3 rounded-[3px] bg-[#FACC15] hover:bg-[#EAB308] text-[#111827] border border-[#111827] text-xs font-semibold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
                >
                  {t('notif.postPrice')}
                </button>
                {!request.seen ? (
                  <button
                    type="button"
                    onClick={() => onMarkSeen(request.id)}
                    className="min-h-[48px] px-3 rounded-[3px] border border-[#E5E0D5] bg-[#FFFFFF] text-xs font-semibold text-[#111827] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
                  >
                    {t('notif.markSeen')}
                  </button>
                ) : null}
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  )
}
