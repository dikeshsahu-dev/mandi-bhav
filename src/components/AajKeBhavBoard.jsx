import { Suspense, lazy, useMemo, useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { SlidersIcon } from './Icons'
import Ltr from './Ltr'
import AvailabilityForm from './AvailabilityForm'
import BoardTools from './BoardTools'
import {
  addSuspiciousReport,
  favouriteKey,
  loadFavourites,
  loadSuspiciousReports,
  saveFavourites,
  saveSuspiciousReports,
  toggleFavourite,
} from '../utils/productTools'
import MarketStrip from './MarketStrip'
import MandiPicker from './MandiPicker'
import MissingMandiRequest from './MissingMandiRequest'
import { buildRegisteredMandiOptions } from '../utils/mandiOptions'
import PriceCard from './PriceCard'
import { mandiName, matchesVegetableSearch, vegName } from '../utils/localizedNames'
import MandiSearchBar from './MandiSearchBar'
import { getQuoteModal } from '../utils/priceTrust'

const GovDataPanel = lazy(() => import('./GovDataPanel'))
const CgMandiDirectory = lazy(() => import('./CgMandiDirectory'))

export default function AajKeBhavBoard({
  quotes,
  mandis,
  vegetables,
  selectedMandi,
  onSelectMandi,
  searchQuery,
  onSearchChange,
  onAnalyzeInTerminal,
  onSubmitAvailability,
  role,
  preferredPlace,
  onPreferredPlaceChange,
  onAddMandi,
  customMandis = [],
}) {
  const { t, language } = useLanguage()
  const [favourites, setFavourites] = useState(() => loadFavourites())
  const [favouritesOnly, setFavouritesOnly] = useState(false)
  const [reports, setReports] = useState(() => loadSuspiciousReports())
  const [reportedQuoteId, setReportedQuoteId] = useState(null)
  const [govFilter, setGovFilter] = useState(null)
  const [showMandiRequest, setShowMandiRequest] = useState(false)
  const [vegAcross, setVegAcross] = useState(null)
  const [directResult, setDirectResult] = useState(null)

  const handleShowGovPrices = (entry) => {
    setGovFilter({ market: entry.market, district: entry.district, nonce: Date.now() })
    window.setTimeout(() => {
      document
        .getElementById('gov-data-panel')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
  }
  const normalizedQuery = searchQuery.trim().toLowerCase()

  const matchingVegetables = vegetables.filter((veg) =>
    matchesVegetableSearch(veg, normalizedQuery),
  )

  const allCards = matchingVegetables
    .map((veg) => {
      const vegQuotes = quotes.filter((q) => q.vegetableId === veg.id)
      if (selectedMandi === 'All') {
        const sorted = [...vegQuotes].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
        const entry = sorted[0]
        if (!entry) return null
        return {
          vegetable: veg,
          entry,
        }
      }
      const entry = vegQuotes.find((q) => q.mandi === selectedMandi)
      if (!entry) return null
      return {
        vegetable: veg,
        entry,
      }
    })
    .filter(Boolean)
  const searchCards = directResult?.entry
    ? [{ vegetable: directResult.vegetable, entry: directResult.entry }]
    : vegAcross
      ? quotes
          .filter((q) => q.vegetableId === vegAcross.id)
          .sort((a, b) => getQuoteModal(b) - getQuoteModal(a))
          .map((entry) => ({ vegetable: vegAcross, entry }))
      : null
  const cards = useMemo(
    () =>
      searchCards ??
      (favouritesOnly
        ? allCards.filter(({ vegetable, entry }) =>
            favourites.includes(favouriteKey(vegetable.id, entry.mandi)),
          )
        : allCards),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [directResult, vegAcross, quotes, allCards, favourites, favouritesOnly],
  )
  const highestEntryId = vegAcross && cards.length > 0 ? cards[0].entry.id : null

  const ensureMandi = (option) => {
    if (!mandis.some((m) => m.toLowerCase() === option.name.toLowerCase())) {
      onAddMandi?.({ name: option.name, place: option.district || '' })
    }
    onSelectMandi(option.name)
  }
  const handleSearchMandi = (option) => {
    ensureMandi(option)
    onSearchChange('')
    setVegAcross(null)
    setDirectResult(null)
    setFavouritesOnly(false)
  }
  const handleSearchVegetable = (vegetable) => {
    onSelectMandi('All')
    onSearchChange('')
    setVegAcross(vegetable)
    setDirectResult(null)
    setFavouritesOnly(false)
  }
  const handleDirectSearch = (option, vegetable) => {
    ensureMandi(option)
    onSearchChange('')
    setVegAcross(null)
    setFavouritesOnly(false)
    const entry =
      quotes.find(
        (q) =>
          q.vegetableId === vegetable.id &&
          q.mandi.toLowerCase() === option.name.toLowerCase(),
      ) || null
    setDirectResult({ vegetable, entry, mandi: option.name })
  }
  const handleClearSearch = () => {
    onSelectMandi('All')
    onSearchChange('')
    setVegAcross(null)
    setDirectResult(null)
    setFavouritesOnly(false)
  }

  const handleToggleFavourite = (vegetableId, mandi) => {
    const next = toggleFavourite(favourites, vegetableId, mandi)
    setFavourites(next)
    saveFavourites(next)
  }

  const handleReportPrice = (entry) => {
    const next = addSuspiciousReport(reports, entry.id)
    setReports(next)
    saveSuspiciousReports(next)
    setReportedQuoteId(entry.id)
  }

  return (
    <section aria-label={t('board.heading')} className="space-y-4">
      <MandiSearchBar
        mandiOptions={buildRegisteredMandiOptions({ customMandis })}
        vegetables={vegetables}
        onSelectMandi={handleSearchMandi}
        onSelectVegetable={handleSearchVegetable}
        onDirectSearch={handleDirectSearch}
        onClear={handleClearSearch}
      />

      <MarketStrip quotes={quotes} selectedMandi={selectedMandi} />

      <BoardTools
        role={role}
        quotes={quotes}
        vegetables={vegetables}
        mandis={mandis}
        favouritesOnly={favouritesOnly}
        onToggleFavouritesOnly={() => setFavouritesOnly((value) => !value)}
        preferredPlace={preferredPlace}
        onPreferredPlaceChange={onPreferredPlaceChange}
      />

      <Suspense fallback={null}>
        <GovDataPanel govFilter={govFilter} onClearGovFilter={() => setGovFilter(null)} />
      </Suspense>

      <Suspense fallback={null}>
        <CgMandiDirectory
          preferredPlace={preferredPlace}
          existingMandis={mandis}
          onAddMandi={onAddMandi}
          onShowGovPrices={handleShowGovPrices}
          role={role}
        />
      </Suspense>

      {onSubmitAvailability ? (
        <AvailabilityForm onSubmitAvailability={onSubmitAvailability} />
      ) : null}

      <div className="bg-[#FFFFFF] rounded-lg border border-[#DDDDDD] p-3.5 sm:p-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-3 border-b border-[#DDDDDD]">
          <div>
            <span className="section-label block">{t('tab.board')}</span>
            <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#1A1A1A] mt-1">
              {t('board.heading')}
            </h2>
            <p className="text-xs text-[#595959] mt-0.5">
              {directResult
                ? t('search.directResult')
                : vegAcross
                  ? t('search.acrossMandis', { veg: vegName(vegAcross, language) })
                  : selectedMandi === 'All'
                    ? t('board.subAll')
                    : t('board.subMandi', { mandi: mandiName(selectedMandi, language, t) })}
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-[#1A1A1A] bg-[#EAF6FD] border border-[#DDDDDD] px-2.5 py-1 rounded-full tabular-nums self-start md:self-auto">
            <Ltr>{cards.length}/{vegetables.length}</Ltr> {t('board.commodities')}
          </span>
        </div>

        <div className="pt-3">
          <div className="tab-scroll scroll-affordance flex flex-nowrap md:flex-wrap items-center gap-2 overflow-x-auto md:overflow-visible md:justify-end pb-1 md:pb-0 -mx-3.5 px-3.5 sm:mx-0 sm:px-0">
            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-[#595959] mr-1">
              <SlidersIcon className="w-3.5 h-3.5" />
              <span>{t('board.mandiFilter')}</span>
            </span>
            {['All', ...(selectedMandi === 'All' ? [] : [selectedMandi])].map((mandi) => {
              const active = selectedMandi === mandi
              return (
                <button
                  key={mandi}
                  type="button"
                  onClick={() => { onSelectMandi(mandi); setVegAcross(null); setDirectResult(null) }}
                  aria-pressed={active}
                  className={`shrink-0 whitespace-nowrap min-h-[48px] px-3.5 rounded-full text-sm font-medium border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD] ${
                    active
                      ? 'bg-[#147CBD] text-white border-[#0B5F94]'
                      : 'bg-[#EAF6FD] text-[#1A1A1A] border-[#DDDDDD] hover:border-[#147CBD]'
                  }`}
                >
                  {mandi === 'All' ? t('board.allMandis') : mandiName(mandi, language, t)}
                </button>
              )
            })}
          </div>
        </div>

        <div className="pt-3 mt-1 border-t border-[#DDDDDD] space-y-3">
          <MandiPicker
            idPrefix="board-mandi"
            options={buildRegisteredMandiOptions({ customMandis })}
            value={selectedMandi === 'All' ? '' : selectedMandi}
            onSelect={(option) => {
              if (!mandis.some((m) => m.toLowerCase() === option.name.toLowerCase())) {
                onAddMandi?.({ name: option.name, place: option.district || '' })
              }
              onSelectMandi(option.name)
            }}
            onMissingMandi={() => setShowMandiRequest((value) => !value)}
          />
          {showMandiRequest ? (
            <MissingMandiRequest
              defaultRole={role === 'agent' ? 'agent' : role === 'visitor' ? 'visitor' : 'farmer'}
              idPrefix="board-mandi-request"
            />
          ) : null}
        </div>
      </div>

      {cards.length === 0 ? (
        <div className="bg-[#FFFFFF] rounded-lg border border-[#DDDDDD] p-6 sm:p-8 text-center space-y-2.5">
          <span className="section-label block">{t('board.noMatch')}</span>
          <p className="font-serif text-lg font-bold text-[#1A1A1A]">
            {directResult && !directResult.entry ? t('search.noPrice') : favouritesOnly && !searchQuery ? t('board.noFavourites') : <>{t('board.noMatch')} &ldquo;{searchQuery}&rdquo;</>}
          </p>
          <p className="text-xs text-[#595959] max-w-md mx-auto">
            {t('board.noMatchHint')}
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={handleClearSearch}
              className="inline-flex items-center min-h-[48px] px-4 rounded-full bg-[#147CBD] hover:bg-[#0B5F94] text-white border border-[#5B9CC4] text-xs font-semibold cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
            >
              {t('board.showAll')}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 min-[1600px]:grid-cols-4 gap-3 sm:gap-4 print-board">
          {cards.map(({ vegetable, entry }) => (
            <PriceCard
              key={entry.id}
              vegetable={vegetable}
              entry={entry}
              onAnalyzeInTerminal={onAnalyzeInTerminal}
              isFavourite={favourites.includes(favouriteKey(vegetable.id, entry.mandi))}
              onToggleFavourite={handleToggleFavourite}
              onReportPrice={handleReportPrice}
              reportThanks={reportedQuoteId === entry.id}
              highlighted={entry.id === highestEntryId || Boolean(directResult?.entry)}
              highlightLabel={entry.id === highestEntryId ? t('search.highest') : directResult?.entry ? t('search.directResult') : null}
            />
          ))}
        </div>
      )}
    </section>
  )
}
