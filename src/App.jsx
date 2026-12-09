import { useEffect, useMemo, useState } from 'react'
import AajKeBhavBoard from './components/AajKeBhavBoard'
import AgentDirectory from './components/AgentDirectory'
import AgentTerminal from './components/AgentTerminal'
import BhavDaaloForm from './components/BhavDaaloForm'
import Header from './components/Header'
import LiveTicker from './components/LiveTicker'
import MandiCompare from './components/MandiCompare'
import RoleEntry from './components/RoleEntry'
import VerifyAgent from './components/VerifyAgent'
import VoiceAgent from './components/VoiceAgent'
import { DISPATCH_ORIGINS, VEGETABLES } from './data/seedData'
import { useLanguage } from './i18n/LanguageContext'
import { getChangePercent } from './utils/format'
import {
  clearAgentProfile,
  loadAgentProfile,
  loadQuotes,
  resetQuotesToDemo,
  saveAgentProfile,
  upsertQuote,
} from './utils/storage'

const ROLE_STORAGE_KEY = 'mandi_bhav_role'
const TEXT_SCALE_KEY = 'mandi_bhav_text_scale'
const CONTRAST_KEY = 'mandi_bhav_contrast'

const FARMER_TABS = ['board', 'compare', 'directory', 'terminal']
const VISITOR_TABS = ['board', 'compare']
const AGENT_TABS = ['post', 'verify']

function loadRole() {
  try {
    const saved = window.localStorage.getItem(ROLE_STORAGE_KEY)
    if (saved === 'farmer' || saved === 'agent' || saved === 'visitor') return saved
  } catch {
    // localStorage blocked; entry screen will ask again
  }
  return null
}

function loadTextScale() {
  try {
    const saved = Number(window.localStorage.getItem(TEXT_SCALE_KEY))
    if ([0.9, 1, 1.15].includes(saved)) return saved
  } catch {
    // Ignore storage errors
  }
  return 1
}

function loadContrast() {
  try {
    return window.localStorage.getItem(CONTRAST_KEY) === '1'
  } catch {
    return false
  }
}

export default function App() {
  const { t } = useLanguage()
  const [quotes, setQuotes] = useState(() => loadQuotes())
  const [agentProfile, setAgentProfile] = useState(() => loadAgentProfile())
  const [role, setRole] = useState(() => loadRole())
  const [showEntry, setShowEntry] = useState(() => loadRole() === null)
  const [activeTab, setActiveTab] = useState(() =>
    loadRole() === 'agent' ? 'post' : 'board',
  )
  const [selectedVegId, setSelectedVegId] = useState(VEGETABLES[0].id)
  const [lotQuintals, setLotQuintals] = useState(25)
  const [terminalRunSignal, setTerminalRunSignal] = useState(0)
  const [terminalOriginId, setTerminalOriginId] = useState(DISPATCH_ORIGINS[0].id)
  const [directorySearchQuery, setDirectorySearchQuery] = useState('')
  const [directoryMandi, setDirectoryMandi] = useState('All')
  const [selectedMandi, setSelectedMandi] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [justPublished, setJustPublished] = useState(null)
  const [textScale, setTextScale] = useState(() => loadTextScale())
  const [highContrast, setHighContrast] = useState(() => loadContrast())
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  )

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  useEffect(() => {
    document.documentElement.style.fontSize = `${Math.round(textScale * 100)}%`
    try {
      window.localStorage.setItem(TEXT_SCALE_KEY, String(textScale))
    } catch {
      // Ignore storage errors
    }
  }, [textScale])

  useEffect(() => {
    document.documentElement.classList.toggle('high-contrast', highContrast)
    try {
      window.localStorage.setItem(CONTRAST_KEY, highContrast ? '1' : '0')
    } catch {
      // Ignore storage errors
    }
  }, [highContrast])

  const navigateTab = (tabId) => {
    setActiveTab(tabId)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const handleSelectRole = (nextRole) => {
    setRole(nextRole)
    try {
      window.localStorage.setItem(ROLE_STORAGE_KEY, nextRole)
    } catch {
      // Ignore storage errors; role still applies for this session
    }
    setShowEntry(false)
    navigateTab(nextRole === 'agent' ? 'post' : 'board')
  }

  const allowedTabs =
    role === 'agent' ? AGENT_TABS : role === 'visitor' ? VISITOR_TABS : FARMER_TABS
  const effectiveTab = allowedTabs.includes(activeTab)
    ? activeTab
    : role === 'agent'
      ? 'post'
      : 'board'

  const marketAvgChange = useMemo(() => {
    const latestPerVeg = VEGETABLES.map((veg) => {
      const vegQuotes = quotes
        .filter((q) => q.vegetableId === veg.id)
        .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
      return vegQuotes[0]
    }).filter(Boolean)

    if (latestPerVeg.length === 0) return 0
    const sum = latestPerVeg.reduce((acc, entry) => acc + getChangePercent(entry), 0)
    return Number((sum / latestPerVeg.length).toFixed(1))
  }, [quotes])

  const hasDemoEntries = useMemo(() => quotes.some((q) => q.isDemo), [quotes])
  const hasUserEdits = useMemo(() => quotes.some((q) => !q.isDemo), [quotes])

  const handleResetDemo = () => {
    const reset = resetQuotesToDemo()
    setQuotes(reset)
    setJustPublished(null)
  }

  const handleSubmitQuote = (submission) => {
    const { nextQuotes } = upsertQuote(quotes, submission)
    setQuotes(nextQuotes)
    const veg = VEGETABLES.find((v) => v.id === submission.vegetableId)
    setJustPublished({
      vegLabel: veg ? `${veg.hindi} / ${veg.english}` : submission.vegetableId,
      mandi: submission.mandi,
      minPrice: submission.minPrice,
      maxPrice: submission.maxPrice,
    })
    // Stay inside the agent portion; the success banner shows on Bhav Daalo.
    navigateTab('post')
  }

  const handleSaveVerifiedAgent = (profile) => {
    saveAgentProfile(profile)
    setAgentProfile(profile)
  }

  const handleClearVerifiedAgent = () => {
    clearAgentProfile()
    setAgentProfile(null)
  }

  const handleAnalyzeInTerminal = (vegId) => {
    setSelectedVegId(vegId)
    navigateTab('terminal')
  }

  const handleOpenBoardForVeg = (queryLabel, mandi) => {
    setSelectedMandi(mandi || 'All')
    setSearchQuery(queryLabel)
    navigateTab('board')
  }

  const handleVoiceShowTerminal = (vegId, quantity) => {
    setSelectedVegId(vegId)
    if (quantity) setLotQuintals(quantity)
    setTerminalRunSignal((n) => n + 1)
    navigateTab('terminal')
  }

  if (showEntry) {
    return (
      <RoleEntry
        onSelectRole={handleSelectRole}
        textScale={textScale}
        onTextScale={setTextScale}
        highContrast={highContrast}
        onToggleContrast={() => setHighContrast((v) => !v)}
      />
    )
  }

  return (
    <div className="app-shell-enter min-h-screen bg-[#F7F8F7] text-[#101828] flex flex-col">
      <a href="#main-content" className="skip-link">
        {t('header.skipToContent')}
      </a>
      <div className="sticky top-0 z-20">
        <Header
          role={role}
          onChangeRole={() => setShowEntry(true)}
          activeTab={effectiveTab}
          onChangeTab={navigateTab}
          marketAvgChange={marketAvgChange}
          hasDemoEntries={hasDemoEntries}
          hasUserEdits={hasUserEdits}
          isOnline={isOnline}
          agentProfile={agentProfile}
          onResetDemo={handleResetDemo}
          textScale={textScale}
          onTextScale={setTextScale}
          highContrast={highContrast}
          onToggleContrast={() => setHighContrast((v) => !v)}
        />
        <LiveTicker quotes={quotes} />
      </div>

      <main
        id="main-content"
        tabIndex={-1}
        key={effectiveTab}
        className="screen-enter flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-5 space-y-6 focus:outline-none"
      >
        {role === 'farmer' && effectiveTab === 'terminal' ? (
          <AgentTerminal
            quotes={quotes}
            selectedVegId={selectedVegId}
            onSelectVegId={setSelectedVegId}
            lotQuintals={lotQuintals}
            onLotQuintalsChange={setLotQuintals}
            originId={terminalOriginId}
            onOriginChange={setTerminalOriginId}
            runSignal={terminalRunSignal}
            onOpenBoardForVeg={handleOpenBoardForVeg}
          />
        ) : null}

        {role !== 'agent' && effectiveTab === 'board' ? (
          <AajKeBhavBoard
            quotes={quotes}
            selectedMandi={selectedMandi}
            onSelectMandi={setSelectedMandi}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            justPublished={null}
            onDismissPublished={() => setJustPublished(null)}
            onAnalyzeInTerminal={role === 'farmer' ? handleAnalyzeInTerminal : undefined}
          />
        ) : null}

        {role !== 'agent' && effectiveTab === 'compare' ? (
          <MandiCompare
            quotes={quotes}
            onAnalyzeInTerminal={role === 'farmer' ? handleAnalyzeInTerminal : undefined}
          />
        ) : null}

        {role === 'farmer' && effectiveTab === 'directory' ? (
          <AgentDirectory
            searchQuery={directorySearchQuery}
            onSearchChange={setDirectorySearchQuery}
            selectedMandi={directoryMandi}
            onSelectMandi={setDirectoryMandi}
          />
        ) : null}

        {role === 'agent' && effectiveTab === 'post' ? (
          <BhavDaaloForm
            quotes={quotes}
            agentProfile={agentProfile}
            justPublished={justPublished}
            onDismissPublished={() => setJustPublished(null)}
            onSubmitQuote={handleSubmitQuote}
            onGoVerify={() => navigateTab('verify')}
          />
        ) : null}

        {role === 'agent' && effectiveTab === 'verify' ? (
          <VerifyAgent
            agentProfile={agentProfile}
            onSaveVerifiedAgent={handleSaveVerifiedAgent}
            onClearVerifiedAgent={handleClearVerifiedAgent}
            onGoPost={() => navigateTab('post')}
          />
        ) : null}
      </main>

      <footer className="border-t border-[#E4E7EC] bg-[#FFFFFF] py-3 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-[#475467]">
          <span>{t('footer.demo')}</span>
          <span className="font-mono text-[11px] text-[#475467]">{t('footer.rates')}</span>
        </div>
      </footer>

      {role === 'farmer' ? (
        <VoiceAgent
          quotes={quotes}
          onShowBoard={handleOpenBoardForVeg}
          onShowTerminal={handleVoiceShowTerminal}
          onNavigateTab={navigateTab}
          originId={terminalOriginId}
        />
      ) : null}
    </div>
  )
}
