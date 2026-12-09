import { useLanguage } from '../i18n/LanguageContext'
import { formatChangePct, formatDateDMY } from '../utils/format'
import Ltr from './Ltr'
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
  const isUp = marketAvgChange >= 0
  const tabs =
    role === 'agent' ? AGENT_TABS : role === 'visitor' ? VISITOR_TABS : FARMER_TABS
  const todayLabel = formatDateDMY()

  return (
    <header className="bg-[#0B3D2E] text-white border-b border-[#06281D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-[4px] border border-white/25 bg-[#083023] flex items-center justify-center shrink-0">
            <TrendLineIcon className="w-5 h-5 text-[#E8590C]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-[-0.025em] leading-none text-white">
                Sabji ka Sensex
              </h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full border border-[#E8590C] text-[#FFD8A8] font-mono text-[10px] font-semibold leading-none">
                {t(hasDemoEntries ? 'board.sourceDemo' : 'board.sourceAgent')}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full border border-white/40 text-white font-mono text-[10px] font-semibold uppercase tracking-[0.12em] leading-none">
                {role === 'agent'
                  ? t('header.roleAgent')
                  : role === 'visitor'
                    ? t('header.roleVisitor')
                    : t('header.roleFarmer')}
              </span>
            </div>
            <p className="text-[11px] text-white/75 mt-1 tracking-wide">
Bhilai &middot; Raipur &middot; Durg
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[4px] bg-[#083023] border border-white/15">
            <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-white/70">
              SABJI INDEX
            </span>
            <span
              className={`font-mono text-xs font-semibold tabular-nums px-1.5 py-0.5 rounded-[4px] ${
                isUp ? 'bg-[#FFFFFF] text-[#15803D]' : 'bg-[#FFFFFF] text-[#B91C1C]'
              }`}
            >
              <Ltr>{isUp ? '▲' : '▼'} {formatChangePct(marketAvgChange)}</Ltr>
            </span>
          </div>

          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border border-white/25 text-[11px] font-mono text-white/90"
            title={t('header.offlineReady')}
          >
            {isOnline ? (
              <WifiIcon className="w-3.5 h-3.5" />
            ) : (
              <WifiOffIcon className="w-3.5 h-3.5 text-[#FFD8A8]" />
            )}
            <span>{isOnline ? t('header.offlineReady') : t('header.offline')}</span>
          </span>

          {role === 'agent' ? (
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label={`${t('notif.title')}${unreadNotifications ? `: ${unreadNotifications}` : ''}`}
              className="relative inline-flex items-center justify-center min-h-[48px] min-w-[48px] rounded-[4px] border border-white/30 hover:bg-[#083023] text-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <BellIcon className="w-5 h-5" />
              {unreadNotifications > 0 ? (
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#E8590C] text-[#101828] font-mono text-[11px] font-bold inline-flex items-center justify-center">
                  <Ltr>{unreadNotifications}</Ltr>
                </span>
              ) : null}
            </button>
          ) : null}

          {role === 'agent' && agentProfile?.isVerified ? (
            <button
              type="button"
              onClick={() => onChangeTab('verify')}
              className="inline-flex items-center gap-1.5 min-h-[48px] px-3 rounded-[4px] bg-[#E8590C] hover:bg-[#C24E0A] text-[#101828] text-[11px] font-mono font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ShieldCheckIcon className="w-3.5 h-3.5" />
              <span>{agentProfile.agentName}</span>
            </button>
          ) : null}

          {hasUserEdits ? (
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-1.5 min-h-[48px] px-3 rounded-[4px] border border-white/30 hover:bg-[#083023] text-white text-[11px] font-mono transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              title={t('header.resetDemo')}
            >
              <RotateCcwIcon className="w-3.5 h-3.5" />
              <span>{t('header.resetDemo')}</span>
            </button>
          ) : null}

          <span className="hidden md:inline-block font-mono text-[11px] text-white/70 tabular-nums pl-1">
            <Ltr>{todayLabel}</Ltr>
          </span>
        </div>
      </div>

      <div className="bg-[#FFFFFF] border-b border-[#E4E7EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-2">
          <LanguageSelect id="header-language-select" />
          <div className="flex items-center gap-2 flex-wrap">
            <AccessibilityControls
              textScale={textScale}
              onTextScale={onTextScale}
              highContrast={highContrast}
              onToggleContrast={onToggleContrast}
            />
            <button
              type="button"
              onClick={onOpenHelp}
              className="min-h-[48px] px-3 rounded-[4px] border border-[#E4E7EC] bg-[#FFFFFF] hover:border-[#0B3D2E] text-[#101828] text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C]"
            >
              <HelpIcon className="w-4 h-4" />
              {t('common.help')}
            </button>
            <button
              type="button"
              onClick={onChangeRole}
              className="min-h-[48px] px-3 rounded-[4px] border border-[#E4E7EC] bg-[#FFFFFF] hover:border-[#0B3D2E] text-[#101828] text-sm font-medium cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C]"
            >
              {t('header.changeRole')}
            </button>
          </div>
        </div>
      </div>

      <nav aria-label={t('header.navLabel')} className="border-t border-white/15 bg-[#083023]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center overflow-x-auto gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeTab(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 min-h-[48px] border-b-2 whitespace-nowrap transition duration-200 cursor-pointer focus:outline-none focus-visible:bg-[#0B3D2E] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E8590C] ${
                  tab.secondary
                    ? 'ms-auto px-2.5 text-[11px] font-medium opacity-90'
                    : 'px-3.5 text-xs font-medium'
                } ${
                  active
                    ? 'border-[#E8590C] text-white bg-[#0B3D2E]'
                    : 'border-transparent text-white/70 hover:text-white hover:bg-[#0B3D2E]/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t(tab.labelKey)}</span>
                {tab.secondary ? (
                  <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-white/25 px-1.5 py-0.5 text-[9px] font-medium normal-case tracking-normal text-white/75">
                    <span className="w-1 h-1 rounded-full bg-[#E8590C]" aria-hidden="true" />
                    {t('tab.terminalWork')}
                  </span>
                ) : null}
                {tab.id === 'verify' && agentProfile?.isVerified ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E8590C]" aria-hidden="true" />
                ) : null}
              </button>
            )
          })}
        </div>
      </nav>
    </header>
  )
}
