import { MANDIS, VEGETABLES } from '../data/seedData'
import { formatINR } from '../utils/format'
import { CloseIcon, SearchIcon, SlidersIcon } from './Icons'
import PriceCard from './PriceCard'

export default function AajKeBhavBoard({
  quotes,
  selectedMandi,
  onSelectMandi,
  searchQuery,
  onSearchChange,
  justPublished,
  onDismissPublished,
  onAnalyzeInTerminal,
}) {
  const normalizedQuery = searchQuery.trim().toLowerCase()

  const matchingVegetables = VEGETABLES.filter((veg) => {
    if (!normalizedQuery) return true
    return (
      veg.hindi.toLowerCase().includes(normalizedQuery) ||
      veg.english.toLowerCase().includes(normalizedQuery) ||
      veg.hindiDevanagari.includes(normalizedQuery) ||
      veg.code.toLowerCase().includes(normalizedQuery)
    )
  })

  const cards = matchingVegetables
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

  return (
    <section aria-label="Aaj ke Bhav price board" className="space-y-4">
      {justPublished ? (
        <div
          role="status"
          className="bg-[#14532D] text-white rounded-[6px] px-4 py-3 flex items-center justify-between gap-3 border border-[#0E3E22]"
        >
          <div className="text-xs leading-relaxed">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#FDE68A] block font-semibold">
              BHAV PUBLISHED &middot; भाव अपडेट हुआ
            </span>
            <span className="mt-0.5 block">
              {justPublished.vegLabel} ({justPublished.mandi}):{' '}
              <strong className="font-mono tabular-nums">
                {formatINR(justPublished.minPrice)}–{formatINR(justPublished.maxPrice)} per quintal
              </strong>
            </span>
          </div>
          <button
            type="button"
            onClick={onDismissPublished}
            aria-label="Dismiss notification"
            className="p-1.5 rounded-[4px] text-white/80 hover:text-white hover:bg-[#0F3F22] cursor-pointer shrink-0"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>
      ) : null}

      <div className="bg-[#FFFFFF] rounded-[6px] border border-[#E5DFD3] p-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-3 border-b border-[#E5DFD3]">
          <div>
            <span className="section-label block">AAJ KE BHAV · आज के भाव</span>
            <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#14532D] mt-1">
              Wholesale Mandi Rates
            </h2>
            <p className="text-xs text-[#78716C] mt-0.5">
              {selectedMandi === 'All'
                ? 'Latest wholesale quotes per quintal across Bhilai, Raipur & Durg'
                : `${selectedMandi} Mandi wholesale rates in ₹ per quintal`}
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-[#14532D] bg-[#FAF7F0] border border-[#E5DFD3] px-2.5 py-1 rounded-[4px] tabular-nums self-start md:self-auto">
            {cards.length}/{VEGETABLES.length} COMMODITIES
          </span>
        </div>

        <div className="pt-3 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6 relative">
            <SearchIcon className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              inputMode="search"
              role="searchbox"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search crop (Tamatar, Potato, प्याज़, TMTR...)"
              aria-label="Search vegetable by name"
              className="w-full h-10 pl-9 pr-9 rounded-[4px] bg-[#FAF7F0] border border-[#E5DFD3] text-sm text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#14532D] focus:bg-[#FFFFFF] transition-colors"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-[4px] text-[#78716C] hover:text-[#1C1917] cursor-pointer"
              >
                <CloseIcon className="w-3.5 h-3.5" />
              </button>
            ) : null}
          </div>

          <div className="md:col-span-6 flex flex-wrap items-center gap-2 md:justify-end">
            <span className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-[#78716C] mr-1">
              <SlidersIcon className="w-3.5 h-3.5" />
              <span>Mandi:</span>
            </span>
            {['All', ...MANDIS].map((mandi) => {
              const active = selectedMandi === mandi
              return (
                <button
                  key={mandi}
                  type="button"
                  onClick={() => onSelectMandi(mandi)}
                  className={`px-3 py-1.5 rounded-[4px] text-xs font-medium border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] ${
                    active
                      ? 'bg-[#14532D] text-white border-[#14532D]'
                      : 'bg-[#FAF7F0] text-[#1C1917] border-[#E5DFD3] hover:border-[#14532D]'
                  }`}
                >
                  {mandi === 'All' ? 'All Mandis' : mandi}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {cards.length === 0 ? (
        <div className="bg-[#FFFFFF] rounded-[6px] border border-[#E5DFD3] p-8 text-center space-y-2.5">
          <span className="section-label block">NO MATCHING CROPS</span>
          <p className="font-serif text-lg font-bold text-[#1C1917]">
            No vegetables matched &ldquo;{searchQuery}&rdquo;
          </p>
          <p className="text-xs text-[#78716C] max-w-md mx-auto">
            Try searching Tamatar, Aaloo, Pyaaz, Bhindi, ticker codes like TMTR, or English names like Tomato or Spinach.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="inline-flex items-center px-4 py-2 rounded-[6px] bg-[#14532D] hover:bg-[#0F3F22] text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              Show all 10 commodities
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {cards.map(({ vegetable, entry }) => (
            <PriceCard
              key={entry.id}
              vegetable={vegetable}
              entry={entry}
              onAnalyzeInTerminal={onAnalyzeInTerminal}
            />
          ))}
        </div>
      )}
    </section>
  )
}
