import { useEffect, useId, useRef, useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { buildGoogleMapsPlaceUrl, searchPlaces } from '../services/transport'
import { MapPinIcon } from './Icons'

// Village/place combobox: type an address, pick from OpenStreetMap
// suggestions, and the exact place (with coordinates) is selected.
// The selected chip links straight to that place on Google Maps.
export default function PlaceAutocomplete({
  value,
  onChange,
  selectedPlace,
  onSelectPlace,
  onClearPlace,
  inputId = 'preferred-place',
}) {
  const { t } = useLanguage()
  const listId = useId()
  const [suggestions, setSuggestions] = useState([])
  const [open, setOpen] = useState(false)
  const [searching, setSearching] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const requestRef = useRef(0)
  const timerRef = useRef(null)

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    requestRef.current += 1
  }, [])

  const queueSearch = (text) => {
    if (timerRef.current) clearTimeout(timerRef.current)
    const query = text.trim()
    if (query.length < 3) {
      setSuggestions([])
      setOpen(false)
      setSearching(false)
      return
    }
    setSearching(true)
    timerRef.current = setTimeout(async () => {
      const request = ++requestRef.current
      const results = await searchPlaces(query)
      if (request !== requestRef.current) return
      setSuggestions(results)
      setActiveIndex(results.length > 0 ? 0 : -1)
      setOpen(true)
      setSearching(false)
    }, 350)
  }

  const choose = (place) => {
    setOpen(false)
    setSuggestions([])
    setActiveIndex(-1)
    onSelectPlace(place)
  }

  const handleKeyDown = (event) => {
    if (!open || suggestions.length === 0) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((index) => (index + 1) % suggestions.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) => (index - 1 + suggestions.length) % suggestions.length)
    } else if (event.key === 'Enter' && activeIndex >= 0) {
      event.preventDefault()
      choose(suggestions[activeIndex])
    } else if (event.key === 'Escape') {
      setOpen(false)
    }
  }

  if (selectedPlace) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 min-h-[52px] px-3.5 rounded-full bg-[#EAF6FD] border border-[#5B9CC4] text-sm font-semibold text-[#1A1A1A]">
          <MapPinIcon className="w-4 h-4 text-[#147CBD]" />
          {selectedPlace.name}
          {selectedPlace.district ? (
            <span className="font-normal text-[#595959]">· {selectedPlace.district}</span>
          ) : null}
        </span>
        <a
          href={buildGoogleMapsPlaceUrl(selectedPlace)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center min-h-[52px] px-4 rounded-full bg-[#147CBD] hover:bg-[#0B5F94] text-white border border-[#5B9CC4] text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
        >
          {t('place.viewOnGoogleMaps')}
        </a>
        <button
          type="button"
          onClick={onClearPlace}
          className="min-h-[52px] px-4 rounded-full border border-[#DDDDDD] bg-[#FFFFFF] text-sm font-semibold text-[#1A1A1A] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
        >
          {t('place.change')}
        </button>
      </div>
    )
  }

  return (
    <div className="relative">
      <input
        id={inputId}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
        aria-autocomplete="list"
        autoComplete="off"
        value={value}
        placeholder={t('place.searchHint')}
        onChange={(event) => {
          onChange(event.target.value)
          queueSearch(event.target.value)
        }}
        onFocus={() => {
          if (suggestions.length > 0) setOpen(true)
        }}
        onBlur={() => {
          // Delay so a tap on a suggestion registers first.
          setTimeout(() => setOpen(false), 150)
        }}
        onKeyDown={handleKeyDown}
        className="w-full min-h-[52px] px-3 rounded-full bg-[#FFFFFF] border border-[#DDDDDD] text-base sm:text-sm text-[#1A1A1A] focus:outline-none focus:border-[#147CBD]"
      />
      {open ? (
        <ul
          id={listId}
          role="listbox"
          aria-label={t('place.label')}
          className="absolute z-20 mt-1.5 w-full max-h-72 overflow-auto rounded-lg border border-[#DDDDDD] bg-[#FFFFFF] shadow-lg py-1"
        >
          {searching ? (
            <li className="px-3.5 py-2.5 text-sm text-[#595959]">{t('place.searching')}</li>
          ) : suggestions.length === 0 ? (
            <li className="px-3.5 py-2.5 text-sm text-[#595959]">{t('place.noSuggestions')}</li>
          ) : (
            suggestions.map((place, index) => (
              <li
                key={`${place.lat},${place.lng}`}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === activeIndex}
              >
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(place)}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={`w-full min-h-[52px] px-3.5 py-2 text-left cursor-pointer focus:outline-none ${index === activeIndex ? 'bg-[#EAF6FD]' : 'bg-[#FFFFFF]'}`}
                >
                  <span className="block text-sm font-semibold text-[#1A1A1A]">
                    {place.name}
                  </span>
                  <span className="block text-xs text-[#595959]">
                    {[place.district, place.state].filter(Boolean).join(', ')}
                  </span>
                </button>
              </li>
            ))
          )}
          <li className="px-3.5 py-1.5 text-[11px] text-[#595959] border-t border-[#DDDDDD]">
            {t('place.suggestionsSource')}
          </li>
        </ul>
      ) : null}
    </div>
  )
}
