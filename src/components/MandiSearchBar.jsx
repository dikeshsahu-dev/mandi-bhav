import { useMemo, useRef, useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import {
  getSearchSuggestions,
  loadRecentSearches,
  parseSearchQuery,
  saveRecentSearch,
} from '../utils/mandiSearch'
import { districtName, mandiName, vegName } from '../utils/localizedNames'
import { CloseIcon, MapPinIcon, SearchIcon } from './Icons'
import VegetableIcon from './VegetableIcon'

export default function MandiSearchBar({
  mandiOptions,
  vegetables,
  onSelectMandi,
  onSelectVegetable,
  onDirectSearch,
  onClear,
}) {
  const { t, language } = useLanguage()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [recent, setRecent] = useState(() => loadRecentSearches())
  const inputRef = useRef(null)

  const parsed = useMemo(
    () => parseSearchQuery(query, { mandiOptions, vegetables }),
    [query, mandiOptions, vegetables],
  )
  const suggestions = useMemo(
    () => getSearchSuggestions(query, { mandiOptions, vegetables }),
    [query, mandiOptions, vegetables],
  )
  const hasDirect = Boolean(parsed.mandi && parsed.vegetable)

  const items = useMemo(() => {
    const list = []
    if (hasDirect) list.push({ kind: 'direct' })
    suggestions.mandis.forEach((option) => list.push({ kind: 'mandi', option }))
    suggestions.vegetables.forEach((vegetable) => list.push({ kind: 'vegetable', vegetable }))
    return list
  }, [hasDirect, suggestions])

  const showRecent = open && !query.trim() && recent.length > 0
  const showDropdown = open && (showRecent || query.trim().length > 0)

  const remember = (label) => setRecent(saveRecentSearch(label))

  const choose = (item) => {
    if (!item) return
    if (item.kind === 'direct') {
      const label = `${mandiName(parsed.mandi.name, language, t)} ${vegName(parsed.vegetable, language)}`
      remember(label)
      setQuery(label)
      onDirectSearch(parsed.mandi, parsed.vegetable)
    } else if (item.kind === 'mandi') {
      const label = mandiName(item.option.name, language, t)
      remember(label)
      setQuery(label)
      onSelectMandi(item.option)
    } else {
      const label = vegName(item.vegetable, language)
      remember(label)
      setQuery(label)
      onSelectVegetable(item.vegetable)
    }
    setOpen(false)
    setActiveIndex(-1)
  }

  const submit = () => {
    if (activeIndex >= 0 && items[activeIndex]) {
      choose(items[activeIndex])
    } else if (hasDirect) {
      choose({ kind: 'direct' })
    } else if (items.length > 0) {
      choose(items[0])
    }
  }

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setOpen(true)
      if (items.length === 0) return
      const delta = event.key === 'ArrowDown' ? 1 : -1
      setActiveIndex((current) => (current + delta + items.length) % items.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      submit()
    } else if (event.key === 'Escape') {
      setOpen(false)
      setActiveIndex(-1)
    }
  }

  const clear = () => {
    setQuery('')
    setOpen(false)
    setActiveIndex(-1)
    onClear?.()
    inputRef.current?.focus()
  }

  const exampleChips = [
    { mandiName: 'Raipur', vegetableId: 'tamatar' },
    { mandiName: 'Bhilai', vegetableId: 'aaloo' },
    { mandiName: 'Durg', vegetableId: 'pyaaz' },
  ]
    .map(({ mandiName: name, vegetableId }) => ({
      option: mandiOptions.find((item) => item.name === name),
      vegetable: vegetables.find((item) => item.id === vegetableId),
    }))
    .filter((chip) => chip.option && chip.vegetable)

  const chooseExample = ({ option, vegetable }) => {
    const label = `${mandiName(option.name, language, t)} ${vegName(vegetable, language)}`
    remember(label)
    setQuery(label)
    setOpen(false)
    onDirectSearch(option, vegetable)
  }

  let flatIndex = -1
  const optionId = (index) => `mandi-search-option-${index}`

  return (
    <div className="relative">
      <label htmlFor="mandi-search" className="sr-only">
        {t('search.label')}
      </label>
      <div className="flex items-center gap-2 rounded-full border-2 border-[#147CBD] bg-[#FFFFFF] ps-4 pe-1.5 py-1.5 shadow-[0_2px_10px_rgba(20,124,189,0.15)] focus-within:border-[#0B5F94]">
        <SearchIcon className="w-5 h-5 shrink-0 text-[#147CBD]" />
        <input
          ref={inputRef}
          id="mandi-search"
          type="text"
          inputMode="search"
          role="combobox"
          aria-expanded={showDropdown}
          aria-controls="mandi-search-listbox"
          aria-activedescendant={activeIndex >= 0 ? optionId(activeIndex) : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(true)
            setActiveIndex(-1)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          onKeyDown={handleKeyDown}
          placeholder={t('search.placeholder')}
          className="min-w-0 flex-1 min-h-[48px] bg-transparent text-base text-[#1A1A1A] placeholder:text-[#595959] focus:outline-none"
        />
        {query ? (
          <button
            type="button"
            onClick={clear}
            aria-label={t('search.clear')}
            className="min-w-[48px] min-h-[48px] inline-flex items-center justify-center rounded-full text-[#595959] hover:text-[#0B5F94] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        ) : null}
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={submit}
          className="shrink-0 min-h-[48px] px-4 sm:px-5 rounded-full bg-[#147CBD] hover:bg-[#0B5F94] text-white text-sm font-semibold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
        >
          {t('search.viewPrices')}
        </button>
      </div>

      {!query ? (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#595959]">{t('search.tryExample')}</span>
          {exampleChips.map((chip) => (
            <button
              key={`${chip.option.name}-${chip.vegetable.id}`}
              type="button"
              onClick={() => chooseExample(chip)}
              className="min-h-[48px] px-3 rounded-full border border-[#5B9CC4] bg-[#EAF6FD] text-sm font-medium text-[#0B5F94] cursor-pointer hover:bg-[#D6EEFA] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
            >
              {mandiName(chip.option.name, language, t)} · {vegName(chip.vegetable, language)}
            </button>
          ))}
        </div>
      ) : null}

      {showDropdown ? (
        <div
          id="mandi-search-listbox"
          role="listbox"
          aria-label={t('search.label')}
          className="absolute z-30 mt-2 w-full max-h-[70vh] overflow-y-auto rounded-2xl border border-[#5B9CC4] bg-[#FFFFFF] shadow-lg py-2"
        >
          {showRecent ? (
            <>
              <p className="px-4 pt-1 pb-1 text-[11px] font-mono uppercase tracking-wider text-[#595959]">
                {t('search.recent')}
              </p>
              {recent.map((label) => (
                <button
                  key={label}
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    setQuery(label)
                    const again = parseSearchQuery(label, { mandiOptions, vegetables })
                    if (again.mandi && again.vegetable) onDirectSearch(again.mandi, again.vegetable)
                    else if (again.mandi) onSelectMandi(again.mandi)
                    else if (again.vegetable) onSelectVegetable(again.vegetable)
                    setOpen(false)
                  }}
                  className="w-full min-h-[48px] px-4 text-start text-sm text-[#1A1A1A] hover:bg-[#EAF6FD] cursor-pointer"
                >
                  {label}
                </button>
              ))}
            </>
          ) : items.length === 0 ? (
            <p className="px-4 py-3 text-sm text-[#595959]">{t('search.noResults')}</p>
          ) : (
            <>
              {hasDirect ? (
                <button
                  id={optionId(++flatIndex)}
                  type="button"
                  role="option"
                  aria-selected={activeIndex === flatIndex}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose({ kind: 'direct' })}
                  className={`w-full min-h-[52px] px-4 flex items-center gap-3 text-start cursor-pointer ${activeIndex === flatIndex ? 'bg-[#EAF6FD]' : 'hover:bg-[#EAF6FD]'}`}
                >
                  <SearchIcon className="w-5 h-5 shrink-0 text-[#147CBD]" />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-[#1A1A1A]">
                      {mandiName(parsed.mandi.name, language, t)} · {vegName(parsed.vegetable, language)}
                    </span>
                    <span className="block text-xs text-[#595959]">{t('search.directResult')}</span>
                  </span>
                </button>
              ) : null}

              {suggestions.mandis.length > 0 ? (
                <>
                  <p className="px-4 pt-2 pb-1 text-[11px] font-mono uppercase tracking-wider text-[#595959]">
                    {t('search.mandis')}
                  </p>
                  {suggestions.mandis.map((option) => {
                    const index = ++flatIndex
                    return (
                      <button
                        key={`mandi-${option.name}`}
                        id={optionId(index)}
                        type="button"
                        role="option"
                        aria-selected={activeIndex === index}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => choose({ kind: 'mandi', option })}
                        className={`w-full min-h-[52px] px-4 flex items-center gap-3 text-start cursor-pointer ${activeIndex === index ? 'bg-[#EAF6FD]' : 'hover:bg-[#EAF6FD]'}`}
                      >
                        <MapPinIcon className="w-5 h-5 shrink-0 text-[#147CBD]" />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-[#1A1A1A]">
                            {mandiName(option.name, language, t)}
                          </span>
                          {option.district ? (
                            <span className="block text-xs text-[#595959]">
                              {districtName(option.district, language)}
                            </span>
                          ) : null}
                        </span>
                      </button>
                    )
                  })}
                </>
              ) : null}

              {suggestions.vegetables.length > 0 ? (
                <>
                  <p className="px-4 pt-2 pb-1 text-[11px] font-mono uppercase tracking-wider text-[#595959]">
                    {t('search.vegetables')}
                  </p>
                  {suggestions.vegetables.map((vegetable) => {
                    const index = ++flatIndex
                    return (
                      <button
                        key={`veg-${vegetable.id}`}
                        id={optionId(index)}
                        type="button"
                        role="option"
                        aria-selected={activeIndex === index}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => choose({ kind: 'vegetable', vegetable })}
                        className={`w-full min-h-[52px] px-4 flex items-center gap-3 text-start cursor-pointer ${activeIndex === index ? 'bg-[#EAF6FD]' : 'hover:bg-[#EAF6FD]'}`}
                      >
                        <VegetableIcon vegetable={vegetable} className="w-7 h-7 shrink-0" />
                        <span className="text-sm font-semibold text-[#1A1A1A]">
                          {vegName(vegetable, language)}
                        </span>
                      </button>
                    )
                  })}
                </>
              ) : null}
            </>
          )}
        </div>
      ) : null}
    </div>
  )
}
