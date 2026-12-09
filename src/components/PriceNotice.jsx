import { useLanguage } from '../i18n/LanguageContext'

// Formal notice that mandi prices keep changing every moment.
// variant "entry": prominent notice box on the entry screen (not dismissible,
// the user has just opened the website and must read it before choosing).
// variant "banner": dismissible banner at the top of the board, once per day.
export default function PriceNotice({ variant = 'banner', onDismiss }) {
  const { t } = useLanguage()
  const dismissible = variant === 'banner' && typeof onDismiss === 'function'

  return (
    <div
      role="note"
      aria-label={t('notice.label')}
      className={`rounded-[3px] border border-[#E5E0D5] border-s-4 border-s-[#111827] bg-[#FEF3C7] text-[#111827] ${
        variant === 'entry' ? 'px-4 py-4 sm:px-5' : 'px-4 py-3'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wide text-[#111827]">
            {t('notice.label')}
          </p>
          <p
            className={`mt-1 leading-relaxed ${
              variant === 'entry' ? 'text-base font-medium' : 'text-sm'
            }`}
          >
            {t('notice.body')}
          </p>
        </div>
        {dismissible ? (
          <button
            type="button"
            onClick={onDismiss}
            aria-label={t('notice.dismiss')}
            className="shrink-0 inline-flex items-center justify-center w-12 h-12 -m-1 rounded-[3px] text-xl leading-none text-[#57534E] hover:text-[#111827] hover:bg-[#FFFFFF] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
          >
            <span aria-hidden="true">&times;</span>
          </button>
        ) : null}
      </div>
    </div>
  )
}
