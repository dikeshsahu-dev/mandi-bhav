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
      className="fixed inset-x-3 top-[calc(12px+env(safe-area-inset-top,0px))] sm:inset-x-auto sm:top-20 sm:right-5 sm:w-[420px] max-h-[calc(100dvh-24px)] overflow-y-auto overscroll-contain z-50 bg-[#FFFFFF] border border-[#DDDDDD] rounded-lg shadow-sm"
    >
      <div className="bg-[#147CBD] text-white px-4 py-3 flex items-center justify-between gap-2">
        <span className="font-semibold text-sm">{t('notif.title')}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('post.cancel')}
          className="min-w-[48px] min-h-[48px] inline-flex items-center justify-center rounded-full text-white/85 hover:text-white hover:bg-[#0B5F94] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
        >
          <CloseIcon className="w-4 h-4" />
        </button>
      </div>

      <div className="max-h-[65vh] overflow-y-auto p-3 space-y-2">
        {requests.length === 0 ? (
          <p className="text-sm text-[#595959] text-center py-6">{t('notif.empty')}</p>
        ) : (
          requests.map((request) => (
            <article
              key={request.id}
              className={`rounded-lg border px-3 py-3 ${
                request.seen
                  ? 'border-[#DDDDDD] bg-[#FFFFFF]'
                  : 'border-[#5B9CC4] bg-[#EAF6FD]'
              }`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-serif text-base font-bold text-[#1A1A1A] flex items-center gap-2">
                  <VegetableIcon
                    name={request.vegetableEnglish || request.vegetableHindi}
                    className="w-7 h-7 shrink-0"
                  />
                  <span>
                  {vegName(request, language)}
                  </span>
                </h3>
                <span className="text-[11px] text-[#595959]">
                  {timeAgo(request.createdAt, language)}
                </span>
              </div>
              <p className="text-sm text-[#1A1A1A] mt-1">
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
                  className="min-h-[48px] px-3 rounded-full bg-[#147CBD] hover:bg-[#0B5F94] text-white border border-[#5B9CC4] text-xs font-semibold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
                >
                  {t('notif.postPrice')}
                </button>
                {!request.seen ? (
                  <button
                    type="button"
                    onClick={() => onMarkSeen(request.id)}
                    className="min-h-[48px] px-3 rounded-full border border-[#DDDDDD] bg-[#FFFFFF] text-xs font-semibold text-[#1A1A1A] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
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
