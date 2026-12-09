import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import AajKeBhavBoard from './components/AajKeBhavBoard'
import BhavDaaloForm from './components/BhavDaaloForm'
import Header from './components/Header'
import PriceTicker from './components/PriceTicker'
import NotificationsPanel from './components/NotificationsPanel'
import MandiCompare from './components/MandiCompare'
import PriceNotice from './components/PriceNotice'
import BrandLockup from './components/BrandLockup'
import LogoMark from './components/LogoMark'
import RoleEntry from './components/RoleEntry'
import {
  loadDismissedStamp,
  saveDismissal,
  shouldShowNotice,
} from './utils/priceNotice'
import { DISPATCH_ORIGINS, MANDIS, VEGETABLES } from './data/seedData'
import { useLanguage } from './i18n/LanguageContext'
import { getChangePercent } from './utils/format'
import {
  addAgentSubmission,
  loadAgentSubmissions,
  loadPreferredPlace,
  saveAgentSubmissions,
  savePreferredPlace,
} from './utils/productTools'
import { tabsForRole } from './utils/roles'
import {
  AVAILABILITY_EVENT,
  AVAILABILITY_KEY,
  addAvailabilityRequest,
  loadAvailabilityRequests,
  markRequestSeen,
  unreadCount,
} from './utils/availability'
import {
  loadCustomMandis,
  loadCustomVegetables,
  saveCustomMandis,
  saveCustomVegetables,
  sanitizeCustomMandis,
  sanitizeCustomVegetables,
} from './utils/customCatalog'
import {
  clearAgentProfile,
  setAllowedCatalog,
  loadAgentProfile,
  loadQuotes,
  resetQuotesToDemo,
  saveAgentProfile,
  upsertQuote,
} from './utils/storage'

const ROLE_STORAGE_KEY = 'mandi_bhav_role'
const TEXT_SCALE_KEY = 'mandi_bhav_text_scale'
const CONTRAST_KEY = 'mandi_bhav_contrast'

const Analysis = lazy(() => import('./components/Analysis'))
const AgentDirectory = lazy(() => import('./components/AgentDirectory'))
const HelpCentre = lazy(() => import('./components/HelpCentre'))
const AgentTerminal = lazy(() => import('./components/AgentTerminal'))
const VerifyAgent = lazy(() => import('./components/VerifyAgent'))
const VoiceAgent = lazy(() => import('./components/VoiceAgent'))

function ScreenFallback({ label }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-[#FFFFFF] border border-[#E4E7EC] rounded-[3px] px-4 py-8 text-center text-sm font-medium text-[#475467] flex flex-col items-center gap-3"
    >
      <LogoMark className="w-12 h-12" animate />
      <span>{label}</span>
    </div>
  )
}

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
  const [customMandis, setCustomMandis] = useState(() => loadCustomMandis())
  const [customVegetables, setCustomVegetables] = useState(() => loadCustomVegetables())
  const [quotes, setQuotes] = useState(() => {
    setAllowedCatalog({
      vegetableIds: loadCustomVegetables().map((v) => v.id),
      mandiNames: loadCustomMandis().map((m) => m.name),
    })
    return loadQuotes()
  })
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
  const [availabilityRequests, setAvailabilityRequests] = useState(() =>
    loadAvailabilityRequests(),
  )
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [badgeClearedAt, setBadgeClearedAt] = useState(0)
  const [prefillVegetableId, setPrefillVegetableId] = useState(null)
  const [prefillSubmission, setPrefillSubmission] = useState(null)
  const [preferredPlace, setPreferredPlace] = useState(() => loadPreferredPlace())
  const [helpOpen, setHelpOpen] = useState(false)
  const [noticeDismissedStamp, setNoticeDismissedStamp] = useState(() =>
    loadDismissedStamp(),
  )
  const [agentSubmissions, setAgentSubmissions] = useState(() => {
    const saved = loadAgentSubmissions()
    if (saved.length > 0) return saved
    return quotes
      .filter((quote) => !quote.isDemo)
      .map((quote) => ({
        id: `existing-${quote.id}-${quote.updatedAt}`,
        vegetableId: quote.vegetableId,
        vegetableLabel: quote.vegetableId,
        mandi: quote.mandi,
        minPrice: quote.minPrice,
        modalPrice: quote.modalPrice,
        maxPrice: quote.maxPrice,
        agentName: quote.agentName,
        date: quote.date,
        submittedAt: quote.updatedAt,
      }))
  })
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
    const refresh = () => setAvailabilityRequests(loadAvailabilityRequests())
    const onStorage = (event) => {
      if (event.key === AVAILABILITY_KEY) refresh()
    }
    window.addEventListener(AVAILABILITY_EVENT, refresh)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener(AVAILABILITY_EVENT, refresh)
      window.removeEventListener('storage', onStorage)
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

  const allMandis = useMemo(
    () => [...MANDIS, ...customMandis.map((m) => m.name)],
    [customMandis],
  )
  const allVegetables = useMemo(
    () => [...VEGETABLES, ...customVegetables],
    [customVegetables],
  )

  useEffect(() => {
    setAllowedCatalog({
      vegetableIds: customVegetables.map((v) => v.id),
      mandiNames: customMandis.map((m) => m.name),
    })
  }, [customMandis, customVegetables])

  const handleAddMandi = (mandi) => {
    const next = sanitizeCustomMandis([...customMandis, mandi])
    if (next.length === customMandis.length) return false
    setCustomMandis(next)
    saveCustomMandis(next)
    setAllowedCatalog({
      vegetableIds: customVegetables.map((v) => v.id),
      mandiNames: next.map((m) => m.name),
    })
    return true
  }

  const handleAddVegetable = (vegetable) => {
    const next = sanitizeCustomVegetables([...customVegetables, vegetable])
    if (next.length === customVegetables.length) return null
    const added = next[next.length - 1]
    setCustomVegetables(next)
    saveCustomVegetables(next)
    setAllowedCatalog({
      vegetableIds: next.map((v) => v.id),
      mandiNames: customMandis.map((m) => m.name),
    })
    return added
  }

  const ensureVegetable = (hindi, english) => {
    const existing = allVegetables.find(
      (v) =>
        v.hindi.toLowerCase() === hindi.toLowerCase() ||
        v.english.toLowerCase() === english.toLowerCase(),
    )
    if (existing) return existing
    return handleAddVegetable({ hindi, english })
  }

  const handleSubmitAvailability = (request) => {
    const vegetable = ensureVegetable(request.vegetableHindi, request.vegetableEnglish)
    const next = addAvailabilityRequest(availabilityRequests, {
      ...request,
      vegetableId: vegetable?.id || null,
    })
    setAvailabilityRequests(next)
  }

  const unseenRequests = availabilityRequests.filter((request) => !request.seen)
  const badgeCount = unseenRequests.filter(
    (request) => request.createdAt > badgeClearedAt,
  ).length

  const handleOpenNotifications = () => {
    setNotificationsOpen(true)
    setBadgeClearedAt(Date.now())
  }

  const handlePostPriceForRequest = (request) => {
    const vegetable = ensureVegetable(request.vegetableHindi, request.vegetableEnglish)
    if (vegetable) setPrefillVegetableId(vegetable.id)
    setAvailabilityRequests(markRequestSeen(availabilityRequests, request.id))
    setNotificationsOpen(false)
    navigateTab('post')
  }

  const allowedTabs = tabsForRole(role)
  const effectiveTab = allowedTabs.includes(activeTab)
    ? activeTab
    : role === 'agent'
      ? 'post'
      : 'board'

  const marketAvgChange = useMemo(() => {
    const latestPerVeg = allVegetables.map((veg) => {
      const vegQuotes = quotes
        .filter((q) => q.vegetableId === veg.id)
        .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
      return vegQuotes[0]
    }).filter(Boolean)

    if (latestPerVeg.length === 0) return 0
    const sum = latestPerVeg.reduce((acc, entry) => acc + getChangePercent(entry), 0)
    return Number((sum / latestPerVeg.length).toFixed(1))
  }, [quotes, allVegetables])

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
    const veg = allVegetables.find((v) => v.id === submission.vegetableId)
    const nextSubmissions = addAgentSubmission(agentSubmissions, {
      ...submission,
      vegetableLabel: veg ? `${veg.hindi} / ${veg.english}` : submission.vegetableId,
    })
    setAgentSubmissions(nextSubmissions)
    saveAgentSubmissions(nextSubmissions)
    setPrefillSubmission(null)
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
    <div className="app-shell-enter min-h-screen bg-[#F0F9FF] text-[#101828] flex flex-col">
      <a href="#main-content" className="skip-link">
        {t('header.skipToContent')}
      </a>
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
          unreadNotifications={badgeCount}
          onOpenNotifications={handleOpenNotifications}
          onOpenHelp={() => setHelpOpen(true)}
        />
      <div className="sticky top-0 z-20 print:hidden">
        <PriceTicker quotes={quotes} />
      </div>

      <main
        id="main-content"
        tabIndex={-1}
        key={effectiveTab}
        className={`screen-enter flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-5 space-y-4 sm:space-y-6 focus:outline-none ${role === 'farmer' ? 'pb-32' : ''}`}
      >
        {/* Print rate-sheet header (screen-hidden) */}
        <div className="hidden print:flex items-center justify-between border-b-2 border-[#0B2A4A] pb-2 mb-2">
          <BrandLockup variant="horizontal" size="sm" />
          <span className="font-mono text-[11px] text-[#475467]">Bhilai &middot; Durg &middot; Raipur</span>
        </div>

        {role !== 'agent' &&
        effectiveTab === 'board' &&
        shouldShowNotice(noticeDismissedStamp) ? (
          <PriceNotice
            variant="banner"
            onDismiss={() => setNoticeDismissedStamp(saveDismissal())}
          />
        ) : null}

        {role === 'agent' && unseenRequests.length > 0 ? (
          <button
            type="button"
            onClick={handleOpenNotifications}
            className="w-full text-left rounded-[3px] border-s-4 border-s-[#0B2A4A] border-y border-e border-[#E4E7EC] bg-[#E0F2FE] px-4 py-3 text-sm font-semibold text-[#101828] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
          >
            {t('notif.banner', { count: unreadCount(availabilityRequests) })}
          </button>
        ) : null}

        {role === 'farmer' && effectiveTab === 'terminal' ? (
          <Suspense fallback={<ScreenFallback label={t('common.loading')} />}>
          <AgentTerminal
            quotes={quotes}
            mandis={allMandis}
            vegetables={allVegetables}
            selectedVegId={selectedVegId}
            onSelectVegId={setSelectedVegId}
            lotQuintals={lotQuintals}
            onLotQuintalsChange={setLotQuintals}
            originId={terminalOriginId}
            onOriginChange={setTerminalOriginId}
            runSignal={terminalRunSignal}
            onOpenBoardForVeg={handleOpenBoardForVeg}
            preferredPlace={preferredPlace}
          />
          </Suspense>
        ) : null}

        {role !== 'agent' && effectiveTab === 'board' ? (
          <AajKeBhavBoard
            quotes={quotes}
            mandis={allMandis}
            vegetables={allVegetables}
            selectedMandi={selectedMandi}
            onSelectMandi={setSelectedMandi}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onAnalyzeInTerminal={role === 'farmer' ? handleAnalyzeInTerminal : undefined}
            onSubmitAvailability={role === 'farmer' ? handleSubmitAvailability : undefined}
            role={role}
            preferredPlace={preferredPlace}
            onPreferredPlaceChange={(place) => setPreferredPlace(savePreferredPlace(place))}
            onAddMandi={handleAddMandi}
            customMandis={customMandis}
          />
        ) : null}

        {role !== 'agent' && effectiveTab === 'compare' ? (
          <MandiCompare
            quotes={quotes}
            vegetables={allVegetables}
            onAnalyzeInTerminal={role === 'farmer' ? handleAnalyzeInTerminal : undefined}
            mandis={allMandis}
            customMandis={customMandis}
            onAddMandi={handleAddMandi}
            role={role}
          />
        ) : null}

        {role === 'farmer' && effectiveTab === 'analysis' ? (
          <Suspense fallback={<ScreenFallback label={t('common.loading')} />}>
            <Analysis quotes={quotes} mandis={allMandis} vegetables={allVegetables} />
          </Suspense>
        ) : null}

        {role === 'farmer' && effectiveTab === 'directory' ? (
          <Suspense fallback={<ScreenFallback label={t('common.loading')} />}>
          <AgentDirectory
            mandis={allMandis}
            searchQuery={directorySearchQuery}
            onSearchChange={setDirectorySearchQuery}
            selectedMandi={directoryMandi}
            onSelectMandi={setDirectoryMandi}
            preferredPlace={preferredPlace}
            customMandis={customMandis}
            onAddMandi={handleAddMandi}
          />
          </Suspense>
        ) : null}

        {role === 'agent' && effectiveTab === 'post' ? (
          <BhavDaaloForm
            quotes={quotes}
            mandis={allMandis}
            customMandis={customMandis}
            vegetables={allVegetables}
            onAddMandi={handleAddMandi}
            onAddVegetable={handleAddVegetable}
            prefillVegetableId={prefillVegetableId}
            prefillSubmission={prefillSubmission}
            submissions={agentSubmissions}
            onCorrectSubmission={(submission) => {
              setPrefillSubmission(submission)
              navigateTab('post')
              window.scrollTo({ top: 0, behavior: 'instant' })
            }}
            agentProfile={agentProfile}
            justPublished={justPublished}
            onDismissPublished={() => setJustPublished(null)}
            onSubmitQuote={handleSubmitQuote}
            onGoVerify={() => navigateTab('verify')}
          />
        ) : null}

        {role === 'agent' && effectiveTab === 'verify' ? (
          <Suspense fallback={<ScreenFallback label={t('common.loading')} />}>
          <VerifyAgent
            mandis={allMandis}
            agentProfile={agentProfile}
            onSaveVerifiedAgent={handleSaveVerifiedAgent}
            onClearVerifiedAgent={handleClearVerifiedAgent}
            onGoPost={() => navigateTab('post')}
          />
          </Suspense>
        ) : null}
      </main>

      {role === 'agent' && notificationsOpen ? (
        <NotificationsPanel
          requests={availabilityRequests}
          onClose={() => setNotificationsOpen(false)}
          onPostPrice={handlePostPriceForRequest}
          onMarkSeen={(id) =>
            setAvailabilityRequests(markRequestSeen(availabilityRequests, id))
          }
        />
      ) : null}

      <footer className="border-t-[3px] border-t-[#0B2A4A] bg-[#FFFFFF] px-3 sm:px-6 print:hidden">
        <div className="max-w-7xl mx-auto py-6 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 text-xs text-[#475467] pb-[calc(24px+env(safe-area-inset-bottom,0px))]">
          <div>
            <BrandLockup variant="horizontal" size="sm" />
            <p className="mt-2 leading-relaxed">{t('footer.demo')}</p>
            <p className="mt-1 leading-relaxed">{t('notice.short')}</p>
            <p className="font-mono text-[11px] mt-2">{t('footer.rates')}</p>
          </div>
          <nav aria-label="AGMARKNET, e-NAM, data.gov.in, IMD" className="flex flex-col gap-1">
            {[
              ['AGMARKNET', 'https://agmarknet.gov.in'],
              ['e-NAM', 'https://enam.gov.in'],
              ['data.gov.in', 'https://data.gov.in'],
              ['IMD', 'https://mausam.imd.gov.in'],
            ].map(([name, url]) => (
              <a
                key={name}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center min-h-[48px] font-medium text-[#0B2A4A] underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A] rounded-[3px]"
              >
                {name}
              </a>
            ))}
          </nav>
          <div className="flex flex-col items-start gap-2">
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="min-h-[48px] px-3 rounded-[3px] border border-[#E4E7EC] bg-[#FFFFFF] text-sm font-semibold text-[#0B2A4A] hover:border-[#0B2A4A] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
            >
              {t('common.help')}
            </button>
            <span className="font-mono text-[11px] tabular-nums">
              Bhilai &middot; Durg &middot; Raipur
            </span>
          </div>
        </div>
      </footer>

      {helpOpen ? (
        <Suspense fallback={null}>
          <HelpCentre onClose={() => setHelpOpen(false)} />
        </Suspense>
      ) : null}

      {role === 'farmer' ? (
        <Suspense fallback={null}>
        <VoiceAgent
          quotes={quotes}
          onShowBoard={handleOpenBoardForVeg}
          onShowTerminal={handleVoiceShowTerminal}
          onNavigateTab={navigateTab}
          originId={terminalOriginId}
        />
        </Suspense>
      ) : null}
    </div>
  )
}
