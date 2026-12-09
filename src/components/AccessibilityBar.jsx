import { useLanguage } from '../i18n/LanguageContext'
import { ContrastIcon, GlobeIcon } from './Icons'
import Ltr from './Ltr'

export function LanguageSelect({ id = 'language-select' }) {
  const { language, setLanguage, languages, t } = useLanguage()
  return (
    <div className="inline-flex items-center gap-1.5 flex-1 min-w-0 sm:flex-none">
      <GlobeIcon className="w-4 h-4 text-[#1A1A1A] shrink-0" />
      <label htmlFor={id} className="sr-only">
        {t('header.language')}
      </label>
      <select
        id={id}
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        aria-label={t('header.language')}
        className="min-h-[48px] flex-1 min-w-0 sm:flex-none px-2 rounded-full bg-[#FFFFFF] border border-[#DDDDDD] text-sm font-medium text-[#1A1A1A] cursor-pointer focus:outline-none focus:border-[#147CBD]"
      >
        {languages.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.label}
          </option>
        ))}
      </select>
    </div>
  )
}

export function AccessibilityControls({ textScale, onTextScale, highContrast, onToggleContrast }) {
  const { t } = useLanguage()
  const sizeButton = (value, label, ariaLabel, textClass) => (
    <button
      type="button"
      onClick={() => onTextScale(value)}
      aria-label={ariaLabel}
      aria-pressed={textScale === value}
      title={ariaLabel}
      className={`min-w-[48px] min-h-[48px] px-2 rounded-full border font-semibold cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD] ${textClass} ${
        textScale === value
          ? 'bg-[#147CBD] text-white border-[#0B5F94]'
          : 'bg-[#FFFFFF] text-[#1A1A1A] border-[#DDDDDD] hover:border-[#147CBD]'
      }`}
    >
      <Ltr>{label}</Ltr>
    </button>
  )

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div
        role="group"
        aria-label={t('a11y.textSize')}
        className="inline-flex items-center gap-1"
      >
        {sizeButton(0.9, 'A-', t('a11y.smaller'), 'text-xs')}
        {sizeButton(1, 'A', t('a11y.normal'), 'text-sm')}
        {sizeButton(1.15, 'A+', t('a11y.larger'), 'text-base')}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={highContrast}
        onClick={onToggleContrast}
        aria-label={t('a11y.contrast')}
        title={t('a11y.contrast')}
        className="inline-flex items-center gap-2 min-h-[48px] px-2 rounded-full text-sm font-medium text-[#1A1A1A] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
      >
        <ContrastIcon className="w-4 h-4 shrink-0" />
        <span>{t('a11y.contrast')}</span>
        <span
          aria-hidden="true"
          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
            highContrast
              ? 'bg-[#147CBD] border-[#5B9CC4]'
              : 'bg-[#FFFFFF] border-[#5B9CC4]'
          }`}
        >
          <span
            className={`absolute start-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
              highContrast ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0'
            }`}
          />
        </span>
        <span aria-hidden="true" className="font-mono text-[11px] font-semibold uppercase">
          {highContrast ? 'On' : 'Off'}
        </span>
      </button>
    </div>
  )
}
