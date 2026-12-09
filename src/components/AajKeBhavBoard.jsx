import { Suspense, lazy, useMemo, useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { CloseIcon, SearchIcon, SlidersIcon } from './Icons'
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
  const { t } = useLanguage()
  const [favourites, setFavourites] = useState(() => loadFavourites())
  const [favouritesOnly, setFavouritesOnly] = useState(false)
  const [reports, setReports] = useState(() => loadSuspiciousReports())
  const [reportedQuoteId, setReportedQuoteId] = useState(null)
  const [govFilter, setGovFilter] = useState(null)
  const [showMandiRequest, setShowMandiRequest] = useState(false)

  const handleShowGovPrices = (entry) => {
    setGovFilter({ market: entry.market, district: entry.district, nonce: Date.now() })
    window.setTimeout(() => {
      document
        .getElementById('gov-data-panel')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
  }
  const normalizedQuery = searchQuery.trim().toLowerCase()

  const matchingVegetables = vegetables.filter((veg) => {
    if (!normalizedQuery) return true
    return (
      veg.hindi.toLowerCase().includes(normalizedQuery) ||
      veg.english.toLowerCase().includes(normalizedQuery) ||
      veg.hindiDevanagari.includes(normalizedQuery) ||
      veg.code.toLowerCase().includes(normalizedQuery)
    )
  })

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
  const cards = useMemo(
    () =>
      favouritesOnly
        ? allCards.filter(({ vegetable, entry }) =>
            favourites.includes(favouriteKey(vegetable.id, entry.mandi)),
          )
        : allCards,
    [allCards, favourites, favouritesOnly],
  )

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
      <MarketStrip quotes={quotes} />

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

      <div className="bg-[#FFFFFF] rounded-[3px] border border-[#E4E7EC] p-3.5 sm:p-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-3 border-b border-[#E4E7EC]">
          <div>
            <span className="section-label block">{t('tab.board')}</span>
            <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#0B2A4A] mt-1">
              {t('board.heading')}
            </h2>
            <p className="text-xs text-[#475467] mt-0.5">
              {selectedMandi === 'All'
                ? t('board.subAll')
                : t('board.subMandi', { mandi: selectedMandi })}
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-[#0B2A4A] bg-[#F0F9FF] border border-[#E4E7EC] px-2.5 py-1 rounded-[4px] tabular-nums self-start md:self-auto">
            <Ltr>{cards.length}/{vegetables.length}</Ltr> {t('board.commodities')}
          </span>
        </div>

        <div className="pt-3 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6 relative">
            <label htmlFor="board-search" className="sr-only">{t('board.searchLabel')}</label>
            <SearchIcon className="w-4 h-4 text-[#475467] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="board-search"
              type="text"
              inputMode="search"
              role="searchbox"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t('board.searchPlaceholder')}
              className="w-full min-h-[52px] pl-9 pr-12 rounded-[4px] bg-[#F0F9FF] border border-[#E4E7EC] text-base sm:text-sm text-[#101828] placeholder:text-[#475467] focus:outline-none focus:border-[#0B2A4A] focus:bg-[#FFFFFF] transition-colors"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => {
                onSearchChange('')
                setFavouritesOnly(false)
              }}
                aria-label={t('board.clearSearch')}
                className="absolute right-0.5 top-1/2 -translate-y-1/2 min-w-[48px] min-h-[48px] inline-flex items-center justify-center rounded-[4px] text-[#475467] hover:text-[#101828] cursor-pointer"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            ) : null}
          </div>

          <div className="md:col-span-6 tab-scroll scroll-affordance flex flex-nowrap md:flex-wrap items-center gap-2 overflow-x-auto md:overflow-visible md:justify-end pb-1 md:pb-0 -mx-3.5 px-3.5 sm:mx-0 sm:px-0">
            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-[#475467] mr-1">
              <SlidersIcon className="w-3.5 h-3.5" />
              <span>{t('board.mandiFilter')}</span>
            </span>
            {['All', ...(selectedMandi === 'All' ? [] : [selectedMandi])].map((mandi) => {
              const active = selectedMandi === mandi
              return (
                <button
                  key={mandi}
                  type="button"
                  onClick={() => onSelectMandi(mandi)}
                  aria-pressed={active}
                  className={`shrink-0 whitespace-nowrap min-h-[48px] px-3.5 rounded-[4px] text-sm font-medium border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A] ${
                    active
                      ? 'bg-[#0B2A4A] text-white border-[#0B2A4A]'
                      : 'bg-[#F0F9FF] text-[#101828] border-[#E4E7EC] hover:border-[#0B2A4A]'
                  }`}
                >
                  {mandi === 'All' ? t('board.allMandis') : mandi}
                </button>
              )
            })}
          </div>
        </div>

        <div className="pt-3 mt-1 border-t border-[#E4E7EC] space-y-3">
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
        <div className="bg-[#FFFFFF] rounded-[3px] border border-[#E4E7EC] p-6 sm:p-8 text-center space-y-2.5">
          <span className="section-label block">{t('board.noMatch')}</span>
          <p className="font-serif text-lg font-bold text-[#101828]">
            {favouritesOnly && !searchQuery ? t('board.noFavourites') : <>{t('board.noMatch')} &ldquo;{searchQuery}&rdquo;</>}
          </p>
          <p className="text-xs text-[#475467] max-w-md mx-auto">
            {t('board.noMatchHint')}
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={() => {
                onSearchChange('')
                setFavouritesOnly(false)
              }}
              className="inline-flex items-center min-h-[48px] px-4 rounded-[3px] bg-[#0B2A4A] hover:bg-[#08203A] text-white text-xs font-semibold cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
            >
              {t('board.showAll')}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 print-board">
          {cards.map(({ vegetable, entry }) => (
            <PriceCard
              key={entry.id}
              vegetable={vegetable}
              entry={entry}
              onAnalyzeInTerminal={onAnalyzeInTerminal}
              isFavourite={favourites.includes(favouriteKey(vegetable.id, entry.mandi))}
              onToggleFavourite={handleToggleFavourite}
              onReportPrice={handleReportPrice}
              reportCount={reports[entry.id] || 0}
              reportThanks={reportedQuoteId === entry.id}
            />
          ))}
        </div>
      )}
    </section>
  )
}
