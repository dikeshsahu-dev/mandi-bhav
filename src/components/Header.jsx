import { useEffect, useRef } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { formatChangePct, formatDateDMY } from '../utils/format'
import Ltr from './Ltr'
import BrandLockup from './BrandLockup'
import { AccessibilityControls, LanguageSelect } from './AccessibilityBar'
import {
  BarChartIcon,
  BellIcon,
  HelpIcon,
  PlusSquareIcon,
  RotateCcwIcon,
  ScaleIcon,
  ShieldCheckIcon,
  TerminalIcon,
  TrendLineIcon,
  UsersIcon,
  WifiOffIcon,
} from './Icons'

const FARMER_TABS = [
  { id: 'board', labelKey: 'tab.board', icon: TrendLineIcon },
  { id: 'compare', labelKey: 'tab.compare', icon: ScaleIcon },
  { id: 'analysis', labelKey: 'tab.analysis', icon: BarChartIcon },
  { id: 'directory', labelKey: 'tab.directory', icon: UsersIcon },
  { id: 'terminal', labelKey: 'tab.terminal', icon: TerminalIcon, secondary: true },
]

const VISITOR_TABS = [
  { id: 'board', labelKey: 'tab.board', icon: TrendLineIcon },
  { id: 'compare', labelKey: 'tab.compare', icon: ScaleIcon },
]

const AGENT_TABS = [
  { id: 'post', labelKey: 'tab.post', icon: PlusSquareIcon },
  { id: 'verify', labelKey: 'tab.verify', icon: ShieldCheckIcon },
]

export default function Header({
  role,
  onChangeRole,
  activeTab,
  onChangeTab,
  marketAvgChange,
  hasDemoEntries,
  hasUserEdits,
  isOnline,
  agentProfile,
  onResetDemo,
  textScale,
  onTextScale,
  highContrast,
  onToggleContrast,
  unreadNotifications = 0,
  onOpenNotifications,
  onOpenHelp,
}) {
  const { t } = useLanguage()
  const tabBarRef = useRef(null)
  // Keep the active tab visible inside the horizontally scrolling tab bar
  useEffect(() => {
    const bar = tabBarRef.current
    const active = bar?.querySelector('[aria-current="page"]')
    if (!bar || !active) return
    const target = active.offsetLeft - (bar.clientWidth - active.clientWidth) / 2
    bar.scrollTo?.({ left: Math.max(0, target), behavior: 'smooth' })
  }, [activeTab, role])
  const isUp = marketAvgChange >= 0
  const tabs =
    role === 'agent' ? AGENT_TABS : role === 'visitor' ? VISITOR_TABS : FARMER_TABS
  const todayLabel = formatDateDMY()

  return (
    <header className="bg-[#111827] text-white">
      {/* Gazette top line: date, edition, role/source */}
      <div className="border-b border-white/20">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-white/80">
          <span className="font-mono tabular-nums">
            <Ltr>{todayLabel}</Ltr>
            <span data-latin className="ms-1.5 font-semibold tracking-[0.12em]">IST</span>
          </span>
          <span className="font-medium hidden min-[480px]:inline">{t('brand.edition')}</span>
          <span className="inline-flex items-center gap-2">
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-[3px] border border-[#FACC15] text-[#FACC15] font-mono text-[10px] font-semibold leading-none">
              {t(hasDemoEntries ? 'board.sourceDemo' : 'board.sourceAgent')}
            </span>
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-[3px] border border-white/40 text-white/85 font-mono text-[10px] font-semibold leading-none">
              {role === 'agent'
                ? t('header.roleAgent')
                : role === 'visitor'
                  ? t('header.roleVisitor')
                  : t('header.roleFarmer')}
            </span>
          </span>
        </div>
      </div>

      {/* Masthead nameplate */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-3 sm:pt-4 pb-3 flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
        <div className="min-w-0">
          <h1 className="sr-only">
            {t('brand.name')} — {t('brand.tagline')}
          </h1>
          <div aria-hidden="true">
            <BrandLockup variant="horizontal" size="md" hoverReplay dark edition={t('brand.edition')} />
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-[3px] border border-[#FACC15] bg-[#FACC15]">
            <span data-latin className="text-[10px] font-mono font-semibold uppercase tracking-[0.12em] text-[#111827]">
              SABJI INDEX
            </span>
            <span
              className={`font-mono text-xs font-bold tabular-nums ${
                isUp ? 'text-[#15803D]' : 'text-[#B91C1C]'
              }`}
            >
              <Ltr>{isUp ? '▲' : '▼'} {formatChangePct(marketAvgChange)}</Ltr>
            </span>
          </div>

          {!isOnline ? (
            <span className="hidden min-[480px]:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[3px] border border-white/40 text-[11px] font-mono text-white/85">
              <WifiOffIcon className="w-3.5 h-3.5 text-[#FACC15]" />
              <span>{t('header.offline')}</span>
            </span>
          ) : null}

          {role === 'agent' ? (
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label={`${t('notif.title')}${unreadNotifications ? `: ${unreadNotifications}` : ''}`}
              className="relative inline-flex items-center justify-center min-h-[48px] min-w-[48px] rounded-[3px] border border-white/40 hover:border-[#FACC15] text-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
            >
              <BellIcon className="w-5 h-5" />
              {unreadNotifications > 0 ? (
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-[3px] bg-[#B91C1C] text-white font-mono text-[11px] font-bold inline-flex items-center justify-center">
                  <Ltr>{unreadNotifications}</Ltr>
                </span>
              ) : null}
            </button>
          ) : null}

          {role === 'agent' && agentProfile?.isVerified ? (
            <button
              type="button"
              onClick={() => onChangeTab('verify')}
              className="inline-flex items-center gap-1.5 min-h-[48px] px-3 rounded-[3px] bg-[#FACC15] hover:bg-[#EAB308] text-[#111827] border border-[#111827] text-[11px] font-mono font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
            >
              <ShieldCheckIcon className="w-3.5 h-3.5" />
              <span>{agentProfile.agentName}</span>
            </button>
          ) : null}

          {hasUserEdits ? (
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-1.5 min-h-[48px] px-3 rounded-[3px] border border-white/40 hover:border-[#FACC15] text-white text-[11px] font-mono transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
              title={t('header.resetDemo')}
            >
              <RotateCcwIcon className="w-3.5 h-3.5" />
              <span>{t('header.resetDemo')}</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Utility row */}
      <div className="bg-[#FACC15] border-y border-[#111827]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
          <LanguageSelect id="header-language-select" />
          <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto justify-between sm:justify-start">
            <AccessibilityControls
              textScale={textScale}
              onTextScale={onTextScale}
              highContrast={highContrast}
              onToggleContrast={onToggleContrast}
            />
            <button
              type="button"
              onClick={onOpenHelp}
              className="min-h-[48px] px-2.5 sm:px-3 rounded-[3px] border border-[#E5E0D5] bg-[#FFFFFF] hover:border-[#111827] text-[#111827] text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
            >
              <HelpIcon className="w-4 h-4" />
              {t('common.help')}
            </button>
            <button
              type="button"
              onClick={onChangeRole}
              className="min-h-[48px] px-2.5 sm:px-3 rounded-[3px] border border-[#E5E0D5] bg-[#FFFFFF] hover:border-[#111827] text-[#111827] text-sm font-medium cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
            >
              {t('header.changeRole')}
            </button>
          </div>
        </div>
      </div>

      {/* Newspaper section tabs */}
      <nav aria-label={t('header.navLabel')} className="bg-[#111827]">
        <div ref={tabBarRef} className="tab-scroll scroll-affordance max-w-7xl mx-auto px-3 sm:px-6 flex items-stretch overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeTab(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex shrink-0 items-center gap-1.5 min-h-[52px] border-b-[3px] whitespace-nowrap transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FACC15] ${
                  tab.secondary
                    ? 'ms-2 sm:ms-auto px-2.5 text-[12px] font-medium'
                    : 'px-3 sm:px-3.5 text-sm font-semibold'
                } ${
                  active
                    ? 'border-[#FACC15] text-[#FACC15]'
                    : 'border-transparent text-white/75 hover:text-white hover:border-white/40'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t(tab.labelKey)}</span>
                {tab.secondary ? (
                  <span className="hidden sm:inline-flex items-center gap-1 rounded-[3px] border border-white/40 px-1.5 py-0.5 text-[9px] font-medium text-white/80">
                    {t('tab.terminalWork')}
                  </span>
                ) : null}
                {tab.id === 'verify' && agentProfile?.isVerified ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#15803D]" aria-hidden="true" />
                ) : null}
              </button>
            )
          })}
        </div>
        <div className="double-rule" aria-hidden="true" />
      </nav>
    </header>
  )
}
