import { useMemo, useRef, useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { searchMandiOptions } from '../utils/mandiOptions'
import { districtName, mandiName, matchesMandiSearch } from '../utils/localizedNames'
import { SearchIcon } from './Icons'
import Ltr from './Ltr'

const inputClass =
  'w-full min-h-[52px] px-3 rounded-full bg-[#FFFFFF] border border-[#DDDDDD] text-base sm:text-sm text-[#1A1A1A] placeholder:text-[#595959] focus:outline-none focus:border-[#147CBD]'

/**
 * Accessible combobox: the field itself accepts typed input to filter
 * options live, and also opens a dropdown to pick from.
 * Keyboard: ArrowUp/ArrowDown move, Enter picks, Escape closes.
 */
export function Combobox({
  id,
  label,
  query,
  onQueryChange,
  placeholder,
  options,
  onPick,
  renderOption,
  footer,
  emptyText,
}) {
  const [open, setOpen] = useState(false)
  const [highlight, setHighlight] = useState(0)
  const listRef = useRef(null)

  const openList = () => {
    setOpen(true)
    setHighlight(0)
  }

  const pick = (option) => {
    onPick(option)
    setOpen(false)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) {
        openList()
        return
      }
      if (options.length === 0) return
      const delta = event.key === 'ArrowDown' ? 1 : -1
      const next = (highlight + delta + options.length) % options.length
      setHighlight(next)
      listRef.current
        ?.querySelector(`#${id}-option-${next}`)
        ?.scrollIntoView({ block: 'nearest' })
    } else if (event.key === 'Enter' && open && options[highlight]) {
      event.preventDefault()
      pick(options[highlight])
    } else if (event.key === 'Escape' && open) {
      event.preventDefault()
      setOpen(false)
    }
  }

  return (
    <div>
      <label htmlFor={`${id}-input`} className="block text-xs font-semibold text-[#1A1A1A] mb-1.5">
        {label}
      </label>
      <div className="relative">
        <SearchIcon className="w-4 h-4 text-[#595959] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          id={`${id}-input`}
          type="text"
          inputMode="search"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-listbox`}
          aria-activedescendant={
            open && options[highlight] ? `${id}-option-${highlight}` : undefined
          }
          aria-autocomplete="list"
          autoComplete="off"
          value={query}
          onFocus={openList}
          onClick={openList}
          onChange={(event) => {
            onQueryChange(event.target.value)
            setOpen(true)
            setHighlight(0)
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`${inputClass} pl-9 pr-9`}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => (open ? setOpen(false) : openList())}
          className="absolute right-0 top-1/2 -translate-y-1/2 min-w-[48px] min-h-[48px] inline-flex items-center justify-center text-[#595959] cursor-pointer"
        >
          <svg viewBox="0 0 24 24" className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>

      {open ? (
        <div className="mt-2 rounded-lg border border-[#DDDDDD] bg-[#FFFFFF] overflow-hidden">
          {footer}
          {options.length === 0 ? (
            <p className="px-3 py-4 text-sm text-[#595959] text-center">{emptyText}</p>
          ) : (
            <ul
              ref={listRef}
              id={`${id}-listbox`}
              role="listbox"
              aria-label={label}
              className="max-h-60 overflow-y-auto divide-y divide-[#DDDDDD]"
            >
              {options.map((option, index) => (
                <li key={option.key}>
                  <button
                    type="button"
                    id={`${id}-option-${index}`}
                    role="option"
                    aria-selected={index === highlight}
                    onMouseEnter={() => setHighlight(index)}
                    onClick={() => pick(option)}
                    className={`w-full min-h-[52px] px-3 py-2 flex items-center justify-between gap-3 text-left cursor-pointer focus:outline-none ${
                      index === highlight ? 'bg-[#EAF6FD]' : 'bg-[#FFFFFF]'
                    }`}
                  >
                    {renderOption(option, index === highlight)}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  )
}

/**
 * Two-step mandi chooser: first the district combobox (type or pick, with
 * mandi count per district), then the mandi combobox showing only that
 * district's registered mandis. Search works across mandi/district names.
 * The last option is always "Kya aapki mandi isme added nahi hai?".
 */
export default function MandiPicker({
  idPrefix = 'mandi-picker',
  options,
  value = '',
  onSelect,
  onMissingMandi,
  missingContent = null,
}) {
  const { t, language } = useLanguage()
  const [district, setDistrict] = useState('All')
  const [districtQuery, setDistrictQuery] = useState('')
  const [query, setQuery] = useState('')

  const districtOptions = useMemo(() => {
    const counts = new Map()
    for (const option of options) {
      if (!option.district) continue
      counts.set(option.district, (counts.get(option.district) || 0) + 1)
    }
    const all = [
      { key: 'All', value: 'All', label: t('cgDir.allDistricts'), count: options.length },
      ...[...counts.entries()].map(([name, count]) => ({
        key: name,
        value: name,
        label: districtName(name, language),
        count,
      })),
    ]
    const needle = districtQuery.trim().toLowerCase()
    if (!needle || needle === district.toLowerCase() || needle === districtName(district, language).toLowerCase()) return all
    return all.filter(
      (option) =>
        option.label.toLowerCase().includes(needle) ||
        matchesMandiSearch({ name: '', district: option.value }, districtQuery),
    )
  }, [options, districtQuery, district, t, language])

  const mandiOptions = useMemo(() => {
    const inDistrict =
      district === 'All'
        ? options
        : options.filter((option) => option.district === district)
    return searchMandiOptions(inDistrict, query).map((option) => ({
      ...option,
      key: `${option.source}-${option.district}-${option.name}`,
    }))
  }, [options, district, query])

  return (
    <div className="space-y-2">
      <Combobox
        id={`${idPrefix}-district`}
        label={`1. ${t('mandiPicker.districtLabel')}`}
        query={districtQuery}
        onQueryChange={setDistrictQuery}
        placeholder={district === 'All' ? t('cgDir.allDistricts') : districtName(district, language)}
        options={districtOptions}
        emptyText={t('mandiPicker.noResults')}
        onPick={(option) => {
          setDistrict(option.value)
          setDistrictQuery('')
          setQuery('')
        }}
        renderOption={(option) => (
          <>
            <span className="text-sm font-bold text-[#1A1A1A] truncate">{option.label}</span>
            <span className="shrink-0 font-mono text-xs font-semibold text-[#1A1A1A] tabular-nums">
              <Ltr>{t('mandiPicker.count', { count: option.count })}</Ltr>
            </span>
          </>
        )}
      />

      <div className="space-y-2">
      <Combobox
        id={`${idPrefix}-mandi`}
        label={`2. ${t('mandiPicker.label')}`}
        query={query}
        onQueryChange={setQuery}
        placeholder={value ? mandiName(value, language, t) : t('mandiPicker.searchPlaceholder')}
        options={mandiOptions}
        emptyText={t('mandiPicker.noResults')}
        onPick={(option) => {
          onSelect?.(option)
          setQuery('')
        }}
        footer={
          <p className="px-3 py-2 font-mono text-[11px] font-semibold text-[#1A1A1A] border-b border-[#DDDDDD] tabular-nums">
            <Ltr>{t('mandiPicker.count', { count: mandiOptions.length })}</Ltr>
            {district !== 'All' ? ` · ${districtName(district, language)}` : ''}
          </p>
        }
        renderOption={(option) => {
          const active = value && option.name.toLowerCase() === value.toLowerCase()
          return (
            <>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-[#1A1A1A] truncate">
                  {mandiName(option.name, language, t)}
                  {active ? ' ✓' : ''}
                </span>
                {option.district ? (
                  <span className="block text-xs text-[#595959]">{districtName(option.district, language)}</span>
                ) : null}
              </span>
              <span className="shrink-0 px-2 py-1 rounded-lg border border-[#DDDDDD] text-[#595959] bg-[#EAF6FD] font-mono text-[10px] font-semibold">
                {option.source === 'user'
                  ? t('mandiPicker.userTag')
                  : t('mandiPicker.registeredTag')}
              </span>
            </>
          )
        }}
      />

      {onMissingMandi ? (
        <button
          type="button"
          onClick={onMissingMandi}
          className="w-full min-h-[52px] px-3 rounded-full border border-dashed border-[#5B9CC4] bg-[#EAF6FD] text-sm font-bold text-[#1A1A1A] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
        >
          {t('mandiPicker.missing')}
        </button>
      ) : null}

      {missingContent}
      </div>
    </div>
  )
}
