import { useLanguage } from '../i18n/LanguageContext'
import { ContrastIcon, GlobeIcon } from './Icons'
import Ltr from './Ltr'

export function LanguageSelect({ id = 'language-select' }) {
  const { language, setLanguage, languages, t } = useLanguage()
  return (
    <div className="inline-flex items-center gap-1.5 flex-1 min-w-0 sm:flex-none">
      <GlobeIcon className="w-4 h-4 text-[#111827] shrink-0" />
      <label htmlFor={id} className="sr-only">
        {t('header.language')}
      </label>
      <select
        id={id}
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        aria-label={t('header.language')}
        className="min-h-[48px] flex-1 min-w-0 sm:flex-none px-2 rounded-[4px] bg-[#FFFFFF] border border-[#E5E0D5] text-sm font-medium text-[#111827] cursor-pointer focus:outline-none focus:border-[#111827]"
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
      className={`min-w-[48px] min-h-[48px] px-2 rounded-[4px] border font-semibold cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827] ${textClass} ${
        textScale === value
          ? 'bg-[#111827] text-[#FACC15] border-[#111827]'
          : 'bg-[#FFFFFF] text-[#111827] border-[#E5E0D5] hover:border-[#111827]'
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
        className="inline-flex items-center gap-2 min-h-[48px] px-2 rounded-[4px] text-sm font-medium text-[#111827] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
      >
        <ContrastIcon className="w-4 h-4 shrink-0" />
        <span>{t('a11y.contrast')}</span>
        <span
          aria-hidden="true"
          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
            highContrast
              ? 'bg-[#FACC15] border-[#111827]'
              : 'bg-[#FFFFFF] border-[#111827]'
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
