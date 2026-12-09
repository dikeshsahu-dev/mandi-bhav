import { useLanguage } from '../i18n/LanguageContext'
import { ContrastIcon, GlobeIcon } from './Icons'
import Ltr from './Ltr'

export function LanguageSelect({ id = 'language-select' }) {
  const { language, setLanguage, languages, t } = useLanguage()
  return (
    <div className="inline-flex items-center gap-1.5 flex-1 min-w-0 sm:flex-none">
      <GlobeIcon className="w-4 h-4 text-[#0B3D2E] shrink-0" />
      <label htmlFor={id} className="sr-only">
        {t('header.language')}
      </label>
      <select
        id={id}
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        aria-label={t('header.language')}
        className="min-h-[48px] flex-1 min-w-0 sm:flex-none px-2 rounded-[4px] bg-[#FFFFFF] border border-[#E4E7EC] text-sm font-medium text-[#101828] cursor-pointer focus:outline-none focus:border-[#0B3D2E]"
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
      className={`min-w-[48px] min-h-[48px] px-2 rounded-[4px] border font-semibold cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D2E] ${textClass} ${
        textScale === value
          ? 'bg-[#0B3D2E] text-white border-[#0B3D2E]'
          : 'bg-[#FFFFFF] text-[#101828] border-[#E4E7EC] hover:border-[#0B3D2E]'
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
        onClick={onToggleContrast}
        aria-pressed={highContrast}
        aria-label={t('a11y.contrast')}
        title={t('a11y.contrast')}
        className={`inline-flex items-center gap-1.5 min-h-[48px] px-3 rounded-[4px] border text-sm font-medium cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D2E] ${
          highContrast
            ? 'bg-[#101828] text-white border-[#101828]'
            : 'bg-[#FFFFFF] text-[#101828] border-[#E4E7EC] hover:border-[#0B3D2E]'
        }`}
      >
        <ContrastIcon className="w-4 h-4" />
        <span className="hidden sm:inline">{t('a11y.contrast')}</span>
      </button>
    </div>
  )
}
