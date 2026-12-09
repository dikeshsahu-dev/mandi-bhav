import { useLanguage } from '../i18n/LanguageContext'
import { AccessibilityControls, LanguageSelect } from './AccessibilityBar'
import { ArrowRightIcon, ShieldCheckIcon, SproutIcon, TagIcon, TrendLineIcon } from './Icons'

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
      <header className="bg-[#0B3D2E] text-white border-b border-[#06281D]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[4px] border border-white/25 bg-[#083023] flex items-center justify-center shrink-0">
              <TrendLineIcon className="w-5 h-5 text-[#E8590C]" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="font-serif text-xl sm:text-2xl font-bold tracking-[-0.025em] leading-none">
                  Sabji ka Sensex
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full border border-[#E8590C] text-[#FFD8A8] font-mono text-[10px] font-semibold uppercase tracking-[0.12em] leading-none">
                  DEMO
                </span>
              </div>
              <p className="text-[11px] text-white/75 mt-1 tracking-wide">
                Bhilai &middot; Raipur &middot; Durg
              </p>
            </div>
          </div>
        </div>
        <div className="bg-[#FFFFFF] border-b border-[#E4E7EC]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
            <LanguageSelect id="entry-language-select" />
            <AccessibilityControls
              textScale={textScale}
              onTextScale={onTextScale}
              highContrast={highContrast}
              onToggleContrast={onToggleContrast}
            />
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <h1 className="entry-rise font-serif text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#0B3D2E] text-center leading-tight">
          {t('entry.title')}
        </h1>
        <p className="entry-rise entry-delay-1 text-base text-[#475467] text-center mt-3">{t('entry.subtitle')}</p>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => onSelectRole('farmer')}
            className="entry-card entry-delay-2 text-left bg-[#FFFFFF] border border-[#E4E7EC] rounded-[6px] p-6 min-h-[220px] flex flex-col cursor-pointer transition duration-200 hover:border-[#0B3D2E] hover:-translate-y-0.5 active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C]"
          >
            <span className="w-12 h-12 rounded-[6px] bg-[#0B3D2E] text-white flex items-center justify-center">
              <SproutIcon className="w-6 h-6" />
            </span>
            <span className="block text-xl font-semibold text-[#101828] mt-4">
              {t('entry.farmerTitle')}
            </span>
            <span className="block text-sm text-[#475467] leading-relaxed mt-2 flex-1">
              {t('entry.farmerDesc')}
            </span>
            <span className="mt-5 inline-flex items-center justify-center gap-1.5 min-h-[48px] px-4 rounded-[6px] bg-[#0B3D2E] text-white text-sm font-semibold">
              {t('entry.farmerButton')}
              <ArrowRightIcon className="w-4 h-4" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectRole('agent')}
            className="entry-card entry-delay-3 text-left bg-[#FFFFFF] border border-[#E4E7EC] rounded-[6px] p-6 min-h-[220px] flex flex-col cursor-pointer transition duration-200 hover:border-[#0B3D2E] hover:-translate-y-0.5 active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C]"
          >
            <span className="w-12 h-12 rounded-[6px] bg-[#0B3D2E] text-white flex items-center justify-center relative">
              <TagIcon className="w-6 h-6" />
              <ShieldCheckIcon className="w-4 h-4 absolute -bottom-1 -right-1 text-[#E8590C]" />
            </span>
            <span className="block text-xl font-semibold text-[#101828] mt-4">
              {t('entry.agentTitle')}
            </span>
            <span className="block text-sm text-[#475467] leading-relaxed mt-2 flex-1">
              {t('entry.agentDesc')}
            </span>
            <span className="mt-5 inline-flex items-center justify-center gap-1.5 min-h-[48px] px-4 rounded-[6px] bg-[#0B3D2E] text-white text-sm font-semibold">
              {t('entry.agentButton')}
              <ArrowRightIcon className="w-4 h-4" />
            </span>
          </button>
        </div>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => onSelectRole('visitor')}
            className="min-h-[48px] px-3 text-sm font-medium text-[#475467] underline underline-offset-4 hover:text-[#0B3D2E] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C] rounded-[4px]"
          >
            {t('entry.viewOnly')}
          </button>
        </div>
      </main>

      <footer className="border-t border-[#E4E7EC] py-3 px-4 sm:px-6">
        <p className="max-w-5xl mx-auto text-center text-xs text-[#475467]">
          {t('entry.demoLine')}
        </p>
      </footer>
    </div>
  )
}
