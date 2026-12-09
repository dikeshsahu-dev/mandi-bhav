import { DISPATCH_ORIGINS } from '../data/seedData'
import { useLanguage } from '../i18n/LanguageContext'
import { formatINR } from '../utils/format'
import { mandiName, originName, vegName } from '../utils/localizedNames'
import { formatUpdatedAt } from '../utils/priceTrust'
import Ltr from './Ltr'

/**
 * Last five Agent Desk decisions, saved on the device.
 * Extracted from AgentTerminal so the decision form, the live report
 * and the history list each stay readable on their own.
 */
export default function DecisionHistory({ decisionHistory, vegetables, onClear }) {
  const { t, language } = useLanguage()
  return (
<div className="bg-[#FFFFFF] border border-[#DDDDDD] rounded-lg p-4">
  <div className="flex flex-wrap items-center justify-between gap-2">
    <span className="section-label">{t('terminal.history')}</span>
    {decisionHistory.length > 0 ? (
      <button
        type="button"
        onClick={onClear}
        className="min-h-[48px] px-3 rounded-full border border-[#DDDDDD] text-sm font-semibold text-[#B91C1C] hover:border-[#B91C1C] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
      >
        {t('terminal.historyClear')}
      </button>
    ) : null}
  </div>
  {decisionHistory.length === 0 ? (
    <p className="text-sm text-[#595959] mt-2">{t('terminal.historyEmpty')}</p>
  ) : (
    <ul className="mt-3 divide-y divide-[#DDDDDD] border border-[#DDDDDD] rounded-lg overflow-hidden">
      {decisionHistory.map((item) => (
        <li key={item.id} className="px-3 py-3 flex flex-wrap items-center justify-between gap-2 bg-[#FFFFFF]">
          <span className="text-sm text-[#1A1A1A]">
            <strong>{vegName(vegetables.find((veg) => veg.id === item.vegetableId) || item.vegetableLabel || item.vegetableId, language)}</strong> · <Ltr>{item.quantity}</Ltr> · {(() => {
              const origin = DISPATCH_ORIGINS.find((entry) => entry.id === item.originId)
              if (origin) return [item.originLabel, originName(origin, language, t)].filter(Boolean).join(' · ')
              const legacy = DISPATCH_ORIGINS.find((entry) => item.originLabel === entry.label || item.originLabel?.endsWith(` · ${entry.label}`))
              if (legacy) return [item.originLabel.replace(` · ${legacy.label}`, '').replace(legacy.label, ''), originName(legacy, language, t)].filter(Boolean).join(' · ')
              return item.originLabel
            })()}
            <span className="block text-xs text-[#595959]">
              {mandiName(item.winnerMandi, language, t)} · <Ltr>{formatINR(item.netRealization)}</Ltr> (<Ltr>{formatINR(item.netPerQuintal)}</Ltr> {t('common.perQuintal')})
            </span>
          </span>
          <time className="font-mono text-[11px] text-[#595959] tabular-nums" dateTime={new Date(item.createdAt).toISOString()}>
            <Ltr>{formatUpdatedAt(item.createdAt)}</Ltr>
          </time>
        </li>
      ))}
    </ul>
  )}
</div>
  )
}
