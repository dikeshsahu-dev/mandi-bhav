import { formatChangePct } from '../utils/format'
import {
  PlusSquareIcon,
  RotateCcwIcon,
  ScaleIcon,
  ShieldCheckIcon,
  TerminalIcon,
  TrendLineIcon,
  WifiIcon,
  WifiOffIcon,
} from './Icons'

const TABS = [
  { id: 'terminal', label: 'Agent Desk', icon: TerminalIcon },
  { id: 'board', label: 'Aaj ke Bhav', icon: TrendLineIcon },
  { id: 'post', label: 'Bhav Daalo', icon: PlusSquareIcon },
  { id: 'compare', label: 'Compare', icon: ScaleIcon },
  { id: 'verify', label: 'Verify ID', icon: ShieldCheckIcon },
]

export default function Header({
  activeTab,
  onChangeTab,
  marketAvgChange,
  hasDemoEntries,
  hasUserEdits,
  isOnline,
  agentProfile,
  onResetDemo,
}) {
  const isUp = marketAvgChange >= 0
  const todayLabel = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

  return (
    <header className="bg-[#14532D] text-white border-b border-[#0E3E22]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-[4px] border border-white/25 bg-[#0F3F22] flex items-center justify-center shrink-0">
            <TrendLineIcon className="w-5 h-5 text-[#D97706]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-[-0.025em] leading-none text-white">
                Sabji ka Sensex
              </h1>
              {hasDemoEntries ? (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full border border-[#D97706] text-[#FDE68A] font-mono text-[10px] font-semibold uppercase tracking-[0.12em] leading-none">
                  DEMO
                </span>
              ) : (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full border border-white/40 text-white font-mono text-[10px] font-semibold uppercase tracking-[0.12em] leading-none">
                  LIVE
                </span>
              )}
            </div>
            <p className="text-[11px] text-white/75 mt-1 tracking-wide">
              Mandi Bhav Terminal &middot; सब्ज़ी का सेंसेक्स &middot; Bhilai &middot; Raipur &middot; Durg
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[4px] bg-[#0F3F22] border border-white/15">
            <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-white/70">
              SABJI INDEX
            </span>
            <span
              className={`font-mono text-xs font-semibold tabular-nums px-1.5 py-0.5 rounded-[4px] ${
                isUp ? 'bg-[#FFFFFF] text-[#15803D]' : 'bg-[#FFFFFF] text-[#B91C1C]'
              }`}
            >
              {isUp ? '▲' : '▼'} {formatChangePct(marketAvgChange)}
            </span>
          </div>

          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border border-white/25 text-[11px] font-mono text-white/90"
            title="Offline local storage enabled"
          >
            {isOnline ? <WifiIcon className="w-3.5 h-3.5" /> : <WifiOffIcon className="w-3.5 h-3.5 text-[#FDE68A]" />}
            <span>{isOnline ? 'OFFLINE READY' : 'OFFLINE'}</span>
          </span>

          {agentProfile?.isVerified ? (
            <button
              type="button"
              onClick={() => onChangeTab('verify')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#D97706] hover:bg-[#B45309] text-white text-[11px] font-mono font-semibold transition-colors cursor-pointer"
            >
              <ShieldCheckIcon className="w-3.5 h-3.5" />
              <span>{agentProfile.agentName}</span>
            </button>
          ) : null}

          {hasUserEdits ? (
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border border-white/30 hover:bg-[#0F3F22] text-white text-[11px] font-mono transition-colors cursor-pointer"
              title="Reset rates to sample demo data"
            >
              <RotateCcwIcon className="w-3.5 h-3.5" />
              <span>Reset Demo</span>
            </button>
          ) : null}

          <span className="hidden md:inline-block font-mono text-[11px] text-white/70 tabular-nums pl-1">
            {todayLabel}
          </span>
        </div>
      </div>

      <nav
        aria-label="Terminal workspace tabs"
        className="border-t border-white/15 bg-[#0F3F22]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center overflow-x-auto gap-1">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium border-b-2 whitespace-nowrap transition-colors cursor-pointer focus:outline-none focus-visible:bg-[#14532D] ${
                  active
                    ? 'border-[#D97706] text-white bg-[#14532D]'
                    : 'border-transparent text-white/70 hover:text-white hover:bg-[#14532D]/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.id === 'verify' && agentProfile?.isVerified ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" aria-hidden="true" />
                ) : null}
              </button>
            )
          })}
        </div>
      </nav>
    </header>
  )
}
