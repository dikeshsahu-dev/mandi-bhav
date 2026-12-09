import { useEffect, useMemo, useState } from 'react'
import AajKeBhavBoard from './components/AajKeBhavBoard'
import AgentTerminal from './components/AgentTerminal'
import BhavDaaloForm from './components/BhavDaaloForm'
import Header from './components/Header'
import LiveTicker from './components/LiveTicker'
import MandiCompare from './components/MandiCompare'
import VerifyAgent from './components/VerifyAgent'
import { VEGETABLES } from './data/seedData'
import { getChangePercent } from './utils/format'
import {
  clearAgentProfile,
  loadAgentProfile,
  loadQuotes,
  resetQuotesToDemo,
  saveAgentProfile,
  upsertQuote,
} from './utils/storage'

export default function App() {
  const [quotes, setQuotes] = useState(() => loadQuotes())
  const [agentProfile, setAgentProfile] = useState(() => loadAgentProfile())
  const [activeTab, setActiveTab] = useState('terminal')
  const [selectedVegId, setSelectedVegId] = useState(VEGETABLES[0].id)
  const [selectedMandi, setSelectedMandi] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [justPublished, setJustPublished] = useState(null)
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

  const navigateTab = (tabId) => {
    setActiveTab(tabId)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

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
    setSelectedMandi('All')
    setSearchQuery('')
    navigateTab('board')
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

  const handleOpenBoardForVeg = (queryLabel) => {
    setSelectedMandi('All')
    setSearchQuery(queryLabel)
    navigateTab('board')
  }

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#1C1917] flex flex-col">
      <div className="sticky top-0 z-20">
        <Header
          activeTab={activeTab}
          onChangeTab={navigateTab}
          marketAvgChange={marketAvgChange}
          hasDemoEntries={hasDemoEntries}
          hasUserEdits={hasUserEdits}
          isOnline={isOnline}
          agentProfile={agentProfile}
          onResetDemo={handleResetDemo}
        />
        <LiveTicker quotes={quotes} />
      </div>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-5 space-y-6">
        {activeTab === 'terminal' ? (
          <>
            <AgentTerminal
              quotes={quotes}
              selectedVegId={selectedVegId}
              onSelectVegId={setSelectedVegId}
              onOpenBoardForVeg={handleOpenBoardForVeg}
            />
            <div className="pt-4 border-t border-[#E5DFD3]">
              <AajKeBhavBoard
                quotes={quotes}
                selectedMandi={selectedMandi}
                onSelectMandi={setSelectedMandi}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                justPublished={justPublished}
                onDismissPublished={() => setJustPublished(null)}
                onAnalyzeInTerminal={handleAnalyzeInTerminal}
              />
            </div>
          </>
        ) : null}

        {activeTab === 'board' ? (
          <AajKeBhavBoard
            quotes={quotes}
            selectedMandi={selectedMandi}
            onSelectMandi={setSelectedMandi}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            justPublished={justPublished}
            onDismissPublished={() => setJustPublished(null)}
            onAnalyzeInTerminal={handleAnalyzeInTerminal}
          />
        ) : null}

        {activeTab === 'post' ? (
          <BhavDaaloForm
            quotes={quotes}
            agentProfile={agentProfile}
            onSubmitQuote={handleSubmitQuote}
            onGoVerify={() => navigateTab('verify')}
          />
        ) : null}

        {activeTab === 'compare' ? (
          <MandiCompare
            quotes={quotes}
            onAnalyzeInTerminal={handleAnalyzeInTerminal}
          />
        ) : null}

        {activeTab === 'verify' ? (
          <VerifyAgent
            agentProfile={agentProfile}
            onSaveVerifiedAgent={handleSaveVerifiedAgent}
            onClearVerifiedAgent={handleClearVerifiedAgent}
            onGoPost={() => navigateTab('post')}
          />
        ) : null}
      </main>

      <footer className="border-t border-[#E5DFD3] bg-[#FFFFFF] py-3 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-[#78716C]">
          <span>Mandi Agent — PromptWars x Rungta University · Demo data, real bhav nahi hain</span>
          <span className="font-mono text-[11px] text-[#78716C]">
            SABJI KA SENSEX &middot; ALL RATES IN ₹ PER QUINTAL
          </span>
        </div>
      </footer>
    </div>
  )
}
