import { useEffect, useRef } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { CloseIcon } from './Icons'
import LogoMark from './LogoMark'

const OFFICIAL_LINKS = [
  ['https://agmarknet.gov.in', 'help.linkAgmarknet'],
  ['https://enam.gov.in', 'help.linkEnam'],
  ['https://data.gov.in', 'help.linkDataGov'],
  ['https://mausam.imd.gov.in', 'help.linkImd'],
]

const FAQS = [
  ['help.modalQ', 'help.modalA'],
  ['help.rangeQ', 'help.rangeA'],
  ['help.netQ', 'help.netA'],
  ['help.verifyQ', 'help.verifyA'],
  ['help.demoQ', 'help.demoA'],
  ['help.grievanceQ', 'help.grievanceA'],
]

export default function HelpCentre({ onClose }) {
  const { t } = useLanguage()
  const closeRef = useRef(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-40 bg-[#147CBD]/60 p-2 sm:p-6 overflow-y-auto overscroll-contain"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={t('help.title')}
        className="w-[min(96vw,64rem)] mx-auto bg-[#FFFFFF] border border-[#DDDDDD] rounded-lg shadow-none overflow-hidden"
      >
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[#DDDDDD] bg-[#147CBD] text-white">
          <div className="flex items-start gap-3 min-w-0">
            <span className="shrink-0 rounded-[12px] ring-1 ring-white/30"><LogoMark className="w-10 h-10 block" /></span>
            <div>
              <h2 className="font-serif text-2xl font-bold leading-tight">{t('help.title')}</h2>
              <p className="text-sm text-white mt-1">{t('help.sub')}</p>
              <p className="text-xs text-white mt-1 font-medium">{t('brand.name')} — {t('brand.tagline')}</p>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="min-w-[48px] min-h-[48px] inline-flex items-center justify-center rounded-full border border-white/30 hover:bg-[#0B5F94] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div className="divide-y divide-[#DDDDDD] border border-[#DDDDDD] rounded-lg overflow-hidden">
            {FAQS.map(([questionKey, answerKey]) => (
              <details key={questionKey} className="group bg-[#FFFFFF]">
                <summary className="min-h-[48px] px-4 py-3 font-semibold text-[#1A1A1A] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#147CBD]">
                  {t(questionKey)}
                </summary>
                <p className="px-4 pb-4 text-sm leading-relaxed text-[#595959]">{t(answerKey)}</p>
              </details>
            ))}
          </div>

          <div>
            <h3 className="font-serif text-lg font-bold text-[#1A1A1A]">{t('help.officialLinks')}</h3>
            <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {OFFICIAL_LINKS.map(([href, labelKey]) => (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] flex items-center px-3 rounded-full border border-[#DDDDDD] bg-[#EAF6FD] text-sm font-medium text-[#1A1A1A] hover:border-[#147CBD] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
                  >
                    {t(labelKey)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg font-bold text-[#1A1A1A]">{t('footer.contactUs')}</h3>
            <a
              href="https://mail.google.com/mail/?view=cm&fs=1&to=support@digimandi.in&su=DigiMandi%20Support&body=Namaste%20DigiMandi%20Team%2C%0A%0A"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 min-h-[48px] flex items-center px-3 rounded-full border border-[#DDDDDD] bg-[#EAF6FD] text-sm font-medium text-[#1A1A1A] hover:border-[#147CBD] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
            >
              support@digimandi.in
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
