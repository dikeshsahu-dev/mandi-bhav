import { useEffect, useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { formatIstTime } from '../utils/format'
import Ltr from './Ltr'

export default function LiveClock({ className = '' }) {
  const { t } = useLanguage()
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const timeWithSeconds = formatIstTime(now)
  const timeForScreenReader = formatIstTime(now, { seconds: false })

  return (
    <span className={`inline-flex items-baseline gap-1.5 whitespace-nowrap ${className}`}>
      {/* Ticking seconds are visual only; screen readers get the minute
          value below and no live-region announcements every second. */}
      <span aria-hidden="true" className="font-mono font-semibold tabular-nums">
        <Ltr>{t('market.istTime', { time: timeWithSeconds })}</Ltr>
      </span>
      <span className="sr-only">
        {t('market.istTime', { time: timeForScreenReader })}
      </span>
    </span>
  )
}
