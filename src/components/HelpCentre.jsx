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
      className="fixed inset-0 z-40 bg-[#101828]/60 p-2 sm:p-6 overflow-y-auto overscroll-contain"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={t('help.title')}
        className="max-w-3xl mx-auto bg-[#FFFFFF] border border-[#E4E7EC] rounded-[3px] shadow-none overflow-hidden"
      >
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[#E4E7EC] bg-[#0B2A4A] text-white">
          <div className="flex items-start gap-3 min-w-0">
            <span className="shrink-0 rounded-[12px] ring-1 ring-white/30"><LogoMark className="w-10 h-10 block" /></span>
            <div>
              <h2 className="font-serif text-2xl font-bold leading-tight">{t('help.title')}</h2>
              <p className="text-sm text-white/80 mt-1">{t('help.sub')}</p>
              <p className="text-xs text-white/70 mt-1 font-medium">{t('brand.name')} — {t('brand.tagline')}</p>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="min-w-[48px] min-h-[48px] inline-flex items-center justify-center rounded-[4px] border border-white/30 hover:bg-[#08203A] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div className="divide-y divide-[#E4E7EC] border border-[#E4E7EC] rounded-[3px] overflow-hidden">
            {FAQS.map(([questionKey, answerKey]) => (
              <details key={questionKey} className="group bg-[#FFFFFF]">
                <summary className="min-h-[48px] px-4 py-3 font-semibold text-[#101828] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0B2A4A]">
                  {t(questionKey)}
                </summary>
                <p className="px-4 pb-4 text-sm leading-relaxed text-[#475467]">{t(answerKey)}</p>
              </details>
            ))}
          </div>

          <div>
            <h3 className="font-serif text-lg font-bold text-[#0B2A4A]">{t('help.officialLinks')}</h3>
            <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {OFFICIAL_LINKS.map(([href, labelKey]) => (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] flex items-center px-3 rounded-[4px] border border-[#E4E7EC] bg-[#F0F9FF] text-sm font-medium text-[#0B2A4A] hover:border-[#0B2A4A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
                  >
                    {t(labelKey)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg font-bold text-[#0B2A4A]">{t('footer.contactUs')}</h3>
            <a
              href="https://mail.google.com/mail/?view=cm&fs=1&to=support@digimandi.in&su=DigiMandi%20Support&body=Namaste%20DigiMandi%20Team%2C%0A%0A"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 min-h-[48px] flex items-center px-3 rounded-[4px] border border-[#E4E7EC] bg-[#F0F9FF] text-sm font-medium text-[#0B2A4A] hover:border-[#0B2A4A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
            >
              support@digimandi.in
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
