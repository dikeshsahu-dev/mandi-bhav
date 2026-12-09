import { useEffect, useRef } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { formatChangePct, formatDateDMY } from '../utils/format'
import Ltr from './Ltr'
import LogoMark from './LogoMark'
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
  WifiIcon,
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
    bar.scrollTo({ left: Math.max(0, target), behavior: 'smooth' })
  }, [activeTab, role])
  const isUp = marketAvgChange >= 0
  const tabs =
    role === 'agent' ? AGENT_TABS : role === 'visitor' ? VISITOR_TABS : FARMER_TABS
  const todayLabel = formatDateDMY()

  return (
    <header className="bg-[#FFFFFF] text-[#101828]">
      {/* Gazette top line: date, edition, role/source */}
      <div className="border-b border-[#E4E7EC]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-[#475467]">
          <span className="font-mono tabular-nums">
            <Ltr>{todayLabel}</Ltr>
            <span data-latin className="ms-1.5 font-semibold tracking-[0.12em]">IST</span>
          </span>
          <span className="font-medium hidden min-[480px]:inline">Bhilai &middot; Durg &middot; Raipur</span>
          <span className="inline-flex items-center gap-2">
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-[3px] border border-[#101828] text-[#101828] font-mono text-[10px] font-semibold leading-none">
              {t(hasDemoEntries ? 'board.sourceDemo' : 'board.sourceAgent')}
            </span>
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-[3px] border border-[#E4E7EC] text-[#475467] font-mono text-[10px] font-semibold leading-none">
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
        <div className="flex items-center gap-3 min-w-0">
          <LogoMark className="w-10 h-10 sm:w-14 sm:h-14 shrink-0" />
          <div className="min-w-0">
            <h1 className="font-serif text-[26px] min-[400px]:text-3xl sm:text-5xl font-bold tracking-[-0.02em] leading-none text-[#0B3D2E] whitespace-nowrap">
              Sabji ka Sensex
            </h1>
            <p className="text-[11px] sm:text-xs text-[#475467] mt-1.5 font-medium">
              Bhilai &middot; Durg &middot; Raipur
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-[3px] border border-[#E4E7EC] bg-[#F7F8F7]">
            <span data-latin className="text-[10px] font-mono font-semibold uppercase tracking-[0.12em] text-[#475467]">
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

          <span
            className="hidden min-[480px]:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[3px] border border-[#E4E7EC] text-[11px] font-mono text-[#475467]"
            title={t('header.offlineReady')}
          >
            {isOnline ? (
              <WifiIcon className="w-3.5 h-3.5 text-[#0B3D2E]" />
            ) : (
              <WifiOffIcon className="w-3.5 h-3.5 text-[#B91C1C]" />
            )}
            <span>{isOnline ? t('header.offlineReady') : t('header.offline')}</span>
          </span>

          {role === 'agent' ? (
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label={`${t('notif.title')}${unreadNotifications ? `: ${unreadNotifications}` : ''}`}
              className="relative inline-flex items-center justify-center min-h-[48px] min-w-[48px] rounded-[3px] border border-[#E4E7EC] hover:border-[#0B3D2E] text-[#101828] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D2E]"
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
              className="inline-flex items-center gap-1.5 min-h-[48px] px-3 rounded-[3px] bg-[#0B3D2E] hover:bg-[#083023] text-white text-[11px] font-mono font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D2E]"
            >
              <ShieldCheckIcon className="w-3.5 h-3.5" />
              <span>{agentProfile.agentName}</span>
            </button>
          ) : null}

          {hasUserEdits ? (
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-1.5 min-h-[48px] px-3 rounded-[3px] border border-[#E4E7EC] hover:border-[#0B3D2E] text-[#101828] text-[11px] font-mono transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D2E]"
              title={t('header.resetDemo')}
            >
              <RotateCcwIcon className="w-3.5 h-3.5" />
              <span>{t('header.resetDemo')}</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Utility row */}
      <div className="bg-[#F7F8F7] border-y border-[#E4E7EC]">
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
              className="min-h-[48px] px-2.5 sm:px-3 rounded-[3px] border border-[#E4E7EC] bg-[#FFFFFF] hover:border-[#0B3D2E] text-[#101828] text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D2E]"
            >
              <HelpIcon className="w-4 h-4" />
              {t('common.help')}
            </button>
            <button
              type="button"
              onClick={onChangeRole}
              className="min-h-[48px] px-2.5 sm:px-3 rounded-[3px] border border-[#E4E7EC] bg-[#FFFFFF] hover:border-[#0B3D2E] text-[#101828] text-sm font-medium cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D2E]"
            >
              {t('header.changeRole')}
            </button>
          </div>
        </div>
      </div>

      {/* Newspaper section tabs */}
      <nav aria-label={t('header.navLabel')} className="bg-[#FFFFFF]">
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
                className={`inline-flex shrink-0 items-center gap-1.5 min-h-[52px] border-b-[3px] whitespace-nowrap transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0B3D2E] ${
                  tab.secondary
                    ? 'ms-2 sm:ms-auto px-2.5 text-[12px] font-medium'
                    : 'px-3 sm:px-3.5 text-sm font-semibold'
                } ${
                  active
                    ? 'border-[#0B3D2E] text-[#0B3D2E]'
                    : 'border-transparent text-[#475467] hover:text-[#101828] hover:border-[#E4E7EC]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t(tab.labelKey)}</span>
                {tab.secondary ? (
                  <span className="hidden sm:inline-flex items-center gap-1 rounded-[3px] border border-[#E4E7EC] px-1.5 py-0.5 text-[9px] font-medium text-[#475467]">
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
