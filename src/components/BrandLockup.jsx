import { useLanguage } from '../i18n/LanguageContext'
import LogoMark from './LogoMark'

// DigiMandi logo lockups.
// - horizontal: mark + DigiMandi + tagline (masthead, footer, help)
// - stacked: mark over name over tagline (entry screen hero)
// - mark: symbol only (favicon/app icon contexts, loading states)
// Brand name stays Latin "DigiMandi" in every language; the tagline
// "Sabji ka Sensex" is localized via brand.tagline.
const SIZES = {
  sm: { mark: 'w-9 h-9', name: 'text-lg', tagline: 'text-[11px]' },
  md: { mark: 'w-10 h-10 sm:w-14 sm:h-14', name: 'text-[26px] min-[400px]:text-3xl sm:text-5xl', tagline: 'text-[11px] sm:text-xs' },
  lg: { mark: 'w-16 h-16 sm:w-20 sm:h-20', name: 'text-4xl min-[400px]:text-5xl sm:text-6xl', tagline: 'text-sm sm:text-base' },
}

export default function BrandLockup({
  variant = 'horizontal',
  size = 'md',
  animate = false,
  hoverReplay = false,
  edition = '',
  dark = false,
}) {
  const { t } = useLanguage()
  const s = SIZES[size] || SIZES.md
  const nameColor = dark ? 'text-white' : 'text-[#111827]'
  const taglineColor = dark ? 'text-white/80' : 'text-[#57534E]'

  if (variant === 'mark') {
    return <LogoMark className={s.mark} animate={animate} hoverReplay={hoverReplay} />
  }

  if (variant === 'stacked') {
    return (
      <div className="flex flex-col items-start gap-3">
        <LogoMark className={s.mark} animate={animate} hoverReplay={hoverReplay} />
        <div className="min-w-0">
          <span
            className={`block font-serif ${s.name} font-bold tracking-[-0.02em] leading-none ${nameColor} whitespace-nowrap`}
          >
            {t('brand.name')}
          </span>
          <span className={`block ${s.tagline} ${taglineColor} mt-2 font-medium`}>
            <span className={`font-semibold ${dark ? 'text-[#FACC15]' : 'text-[#111827]'}`}>
              {t('brand.tagline')}
            </span>
            {edition ? <span> &middot; {edition}</span> : null}
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3 min-w-0">
      <LogoMark
        className={`${s.mark} shrink-0`}
        animate={animate}
        hoverReplay={hoverReplay}
      />
      <div className="min-w-0">
        <span
          className={`block font-serif ${s.name} font-bold tracking-[-0.02em] leading-none ${nameColor} whitespace-nowrap`}
        >
          {t('brand.name')}
        </span>
        <span className={`block ${s.tagline} ${taglineColor} mt-1.5 font-medium`}>
          <span className={`font-semibold ${dark ? 'text-[#FACC15]' : 'text-[#111827]'}`}>
            {t('brand.tagline')}
          </span>
          {edition ? <span> &middot; {edition}</span> : null}
        </span>
      </div>
    </div>
  )
}
