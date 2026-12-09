import { useLanguage } from '../i18n/LanguageContext'
import { formatDateDMY } from '../utils/format'
import { AccessibilityControls, LanguageSelect } from './AccessibilityBar'
import { ArrowRightIcon, SproutIcon, TagIcon } from './Icons'
import LogoMark from './LogoMark'
import Ltr from './Ltr'
import PriceNotice from './PriceNotice'

export default function RoleEntry({
  onSelectRole,
  textScale,
  onTextScale,
  highContrast,
  onToggleContrast,
}) {
  const { t } = useLanguage()

  return (
    <div className="app-shell-enter min-h-screen bg-[#FFFFFF] text-[#101828] flex flex-col">
      <header className="bg-[#FFFFFF]">
        <div className="border-b border-[#E4E7EC]">
          <div className="max-w-6xl mx-auto px-3 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-[#475467]">
            <span className="font-mono tabular-nums">
              <Ltr>{formatDateDMY()}</Ltr>
              <span data-latin className="ms-1.5 font-semibold tracking-[0.12em]">IST</span>
            </span>
            <span className="font-medium hidden min-[480px]:inline">Bhilai &middot; Durg &middot; Raipur</span>
            <span
              data-latin
              className="inline-flex items-center px-1.5 py-0.5 rounded-[3px] border border-[#101828] text-[#101828] font-mono text-[10px] font-semibold uppercase tracking-[0.12em] leading-none"
            >
              DEMO
            </span>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-3 sm:px-6 pt-4 sm:pt-5 pb-4 flex items-center gap-3">
          <LogoMark className="w-10 h-10 sm:w-16 sm:h-16 shrink-0" />
          <div className="min-w-0">
            <span className="block font-serif text-[28px] min-[400px]:text-4xl sm:text-6xl font-bold tracking-[-0.02em] leading-none text-[#0B3D2E] whitespace-nowrap">
              Sabji ka Sensex
            </span>
            <span className="block text-[11px] sm:text-xs text-[#475467] mt-2 font-medium">
              Bhilai &middot; Durg &middot; Raipur
            </span>
          </div>
        </div>
        <div className="bg-[#F7F8F7] border-y border-[#E4E7EC]">
          <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
            <LanguageSelect id="entry-language-select" />
            <AccessibilityControls
              textScale={textScale}
              onTextScale={onTextScale}
              highContrast={highContrast}
              onToggleContrast={onToggleContrast}
            />
          </div>
        </div>
        <div className="double-rule" aria-hidden="true" />
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 py-6 sm:py-12">
        <div className="entry-rise mb-6 sm:mb-8">
          <PriceNotice variant="entry" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          <div className="lg:col-span-5">
            <h1 className="entry-rise font-serif text-3xl sm:text-5xl font-bold tracking-[-0.02em] text-[#101828] leading-[1.12]">
              {t('entry.title')}
            </h1>
            <p className="entry-rise entry-delay-1 text-base sm:text-lg text-[#475467] leading-relaxed mt-4 max-w-md">
              {t('entry.subtitle')}
            </p>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-4">
            <button
              type="button"
              onClick={() => onSelectRole('farmer')}
              className="entry-card entry-delay-2 text-left bg-[#FFFFFF] border border-[#E4E7EC] border-t-[3px] border-t-[#0B3D2E] rounded-[3px] p-4 sm:p-6 flex gap-3 sm:gap-6 cursor-pointer transition-colors hover:bg-[#F7F8F7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D2E]"
            >
              <span className="font-mono text-xl sm:text-3xl font-bold text-[#0B3D2E] tabular-nums leading-none pt-1">
                <Ltr>01</Ltr>
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <SproutIcon className="w-5 h-5 text-[#0B3D2E] shrink-0" />
                  <span className="font-serif text-2xl font-bold text-[#101828] leading-tight">
                    {t('entry.farmerTitle')}
                  </span>
                </span>
                <span className="block text-[15px] text-[#475467] leading-relaxed mt-2">
                  {t('entry.farmerDesc')}
                </span>
                <span className="mt-4 flex sm:inline-flex w-full sm:w-auto items-center justify-center gap-1.5 min-h-[52px] px-4 rounded-[3px] bg-[#0B3D2E] text-white text-base sm:text-sm font-semibold">
                  {t('entry.farmerButton')}
                  <ArrowRightIcon className="w-4 h-4" />
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => onSelectRole('agent')}
              className="entry-card entry-delay-3 text-left bg-[#FFFFFF] border border-[#E4E7EC] border-t-[3px] border-t-[#0B3D2E] rounded-[3px] p-4 sm:p-6 flex gap-3 sm:gap-6 cursor-pointer transition-colors hover:bg-[#F7F8F7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D2E]"
            >
              <span className="font-mono text-xl sm:text-3xl font-bold text-[#0B3D2E] tabular-nums leading-none pt-1">
                <Ltr>02</Ltr>
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <TagIcon className="w-5 h-5 text-[#0B3D2E] shrink-0" />
                  <span className="font-serif text-2xl font-bold text-[#101828] leading-tight">
                    {t('entry.agentTitle')}
                  </span>
                </span>
                <span className="block text-[15px] text-[#475467] leading-relaxed mt-2">
                  {t('entry.agentDesc')}
                </span>
                <span className="mt-4 flex sm:inline-flex w-full sm:w-auto items-center justify-center gap-1.5 min-h-[52px] px-4 rounded-[3px] bg-[#0B3D2E] text-white text-base sm:text-sm font-semibold">
                  {t('entry.agentButton')}
                  <ArrowRightIcon className="w-4 h-4" />
                </span>
              </span>
            </button>

            <div>
              <button
                type="button"
                onClick={() => onSelectRole('visitor')}
                className="min-h-[48px] px-1 text-sm font-medium text-[#475467] underline underline-offset-4 hover:text-[#0B3D2E] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D2E] rounded-[3px]"
              >
                {t('entry.viewOnly')}
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#E4E7EC] py-3 px-4 sm:px-6">
        <p className="max-w-6xl mx-auto text-center text-xs text-[#475467]">
          {t('entry.demoLine')}
        </p>
      </footer>
    </div>
  )
}
