import { useMemo, useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { formatINR } from '../utils/format'
import {
  addPriceAlert,
  buildPricesCsv,
  downloadTextFile,
  evaluatePriceAlerts,
  loadPriceAlerts,
  savePriceAlerts,
} from '../utils/productTools'
import { BellIcon, DownloadIcon, MapPinIcon, StarIcon } from './Icons'
import Ltr from './Ltr'
import PlaceAutocomplete from './PlaceAutocomplete'
import { mandiName, vegName } from '../utils/localizedNames'

const inputClass =
  'w-full min-h-[52px] px-3 rounded-full bg-[#FFFFFF] border border-[#DDDDDD] text-base sm:text-sm text-[#1A1A1A] focus:outline-none focus:border-[#147CBD]'
const labelClass = 'block text-sm font-semibold text-[#1A1A1A] mb-1.5'

export default function BoardTools({
  role,
  quotes,
  vegetables,
  mandis,
  favouritesOnly,
  onToggleFavouritesOnly,
  preferredPlace,
  preferredPlaceDetails,
  onPreferredPlaceChange,
}) {
  const { t, language } = useLanguage()
  const [placeInput, setPlaceInput] = useState(preferredPlace || '')
  const [placeSaved, setPlaceSaved] = useState(false)
  const [alerts, setAlerts] = useState(() => loadPriceAlerts())
  const [alertVegId, setAlertVegId] = useState(vegetables[0]?.id || '')
  const [alertMandi, setAlertMandi] = useState(mandis[0] || '')
  const [targetPrice, setTargetPrice] = useState('')
  const [direction, setDirection] = useState('above')
  const [alertError, setAlertError] = useState('')

  const evaluatedAlerts = useMemo(
    () => evaluatePriceAlerts(alerts, quotes),
    [alerts, quotes],
  )
  const triggeredAlerts = evaluatedAlerts.filter((alert) => alert.triggered)

  const handleDownload = () => {
    downloadTextFile(
      `mandi-bhav-${new Date().toISOString().slice(0, 10)}.csv`,
      buildPricesCsv({ quotes, vegetables, language, t }),
    )
  }

  const handleSavePlace = () => {
    onPreferredPlaceChange(placeInput.trim(), null)
    setPlaceSaved(true)
  }

  const handleSelectPlace = (place) => {
    setPlaceInput(place.name)
    onPreferredPlaceChange(place.name, place)
    setPlaceSaved(true)
  }

  const handleAddAlert = (event) => {
    event.preventDefault()
    const target = Number(targetPrice)
    if (!alertVegId || !alertMandi || !(target > 0) || target > 50000) {
      setAlertError(t('alert.error'))
      return
    }
    const next = addPriceAlert(alerts, {
      vegetableId: alertVegId,
      mandi: alertMandi,
      targetPrice: target,
      direction,
    })
    setAlerts(next)
    savePriceAlerts(next)
    setTargetPrice('')
    setAlertError('')
  }

  const handleDeleteAlert = (id) => {
    const next = alerts.filter((alert) => alert.id !== id)
    setAlerts(next)
    savePriceAlerts(next)
  }

  const vegetableLabel = (id) => {
    const veg = vegetables.find((item) => item.id === id)
    return veg ? vegName(veg, language) : vegName(id, language)
  }

  return (
    <section aria-label={t('board.tools')} className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onToggleFavouritesOnly}
          aria-pressed={favouritesOnly}
          className={`flex-1 sm:flex-none justify-center min-h-[52px] px-3 rounded-full border text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD] ${favouritesOnly ? 'bg-[#147CBD] text-white border-[#0B5F94]' : 'bg-[#FFFFFF] text-[#1A1A1A] border-[#DDDDDD] hover:border-[#147CBD]'}`}
        >
          <StarIcon className="w-4 h-4" filled={favouritesOnly} />
          {t('board.favouritesOnly')}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="flex-1 sm:flex-none justify-center min-h-[52px] px-3 rounded-full border border-[#DDDDDD] bg-[#FFFFFF] text-sm font-semibold text-[#1A1A1A] inline-flex items-center gap-1.5 hover:border-[#147CBD] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
        >
          <DownloadIcon className="w-4 h-4" />
          {t('board.downloadCsv')}
        </button>
      </div>

      {role === 'farmer' ? (
        <>
          <div className="bg-[#FFFFFF] border border-[#DDDDDD] rounded-lg p-3.5 sm:p-4">
            <div className="flex items-start gap-2">
              <MapPinIcon className="w-5 h-5 text-[#1A1A1A] shrink-0" />
              <div className="min-w-0 flex-1">
                <h3 className="font-serif text-base font-bold text-[#1A1A1A]">{t('place.title')}</h3>
                {preferredPlace ? (
                  <p className="text-sm text-[#1A1A1A] mt-1">
                    {t('place.greeting', { place: preferredPlace })}
                  </p>
                ) : null}
                <div className="mt-3 flex flex-col sm:flex-row gap-2">
                  <div className="flex-1">
                    <label htmlFor="preferred-place" className={labelClass}>{t('place.label')}</label>
                    <PlaceAutocomplete
                      value={placeInput}
                      onChange={(text) => {
                        setPlaceInput(text)
                        setPlaceSaved(false)
                      }}
                      selectedPlace={preferredPlaceDetails}
                      onSelectPlace={handleSelectPlace}
                      onClearPlace={() => {
                        setPlaceInput('')
                        onPreferredPlaceChange('', null)
                        setPlaceSaved(false)
                      }}
                    />
                  </div>
                  {!preferredPlaceDetails ? (
                  <button
                    type="button"
                    onClick={handleSavePlace}
                    className="sm:self-end w-full sm:w-auto min-h-[52px] px-4 rounded-full bg-[#147CBD] hover:bg-[#0B5F94] text-white border border-[#5B9CC4] text-sm font-semibold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
                  >
                    {t('place.save')}
                  </button>
                  ) : null}
                  {preferredPlace && !preferredPlaceDetails ? (
                    <button
                      type="button"
                      onClick={() => {
                        setPlaceInput('')
                        onPreferredPlaceChange('', null)
                        setPlaceSaved(false)
                      }}
                      className="sm:self-end w-full sm:w-auto min-h-[52px] px-4 rounded-full border border-[#DDDDDD] bg-[#FFFFFF] text-sm font-semibold text-[#1A1A1A] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
                    >
                      {t('place.clear')}
                    </button>
                  ) : null}
                </div>
                {placeSaved && preferredPlace ? (
                  <p role="status" aria-live="polite" className="text-xs font-semibold text-[#15803D] mt-2">
                    {t('place.saved')}
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          <div className="bg-[#FFFFFF] border border-[#DDDDDD] rounded-lg p-3.5 sm:p-4">
            <div className="flex items-start gap-2">
              <BellIcon className="w-5 h-5 text-[#1A1A1A] shrink-0" />
              <div className="min-w-0 flex-1">
                <h3 className="font-serif text-base font-bold text-[#1A1A1A]">{t('alert.title')}</h3>
                <p className="text-xs text-[#595959] mt-1">{t('alert.sub')}</p>

                {triggeredAlerts.length > 0 ? (
                  <div role="status" aria-live="polite" className="mt-3 rounded-lg border border-[#15803D] bg-[#EAF6FD] px-3 py-2.5">
                    <p className="text-sm font-bold text-[#15803D]">{t('alert.bannerTitle')}</p>
                    <ul className="mt-1 space-y-1 text-sm text-[#1A1A1A]">
                      {triggeredAlerts.map((alert) => (
                        <li key={alert.id}>
                          {t('alert.triggered', {
                            veg: vegetableLabel(alert.vegetableId),
                            mandi: mandiName(alert.mandi, language, t),
                            current: `\u2066${formatINR(alert.currentPrice)}\u2069`,
                            target: `\u2066${formatINR(alert.targetPrice)}\u2069`,
                          })}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <form onSubmit={handleAddAlert} className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end" noValidate>
                  <div>
                    <label htmlFor="alert-veg" className={labelClass}>{t('alert.vegetable')}</label>
                    <select id="alert-veg" value={alertVegId} onChange={(e) => setAlertVegId(e.target.value)} className={inputClass}>
                      {vegetables.map((veg) => (
                        <option key={veg.id} value={veg.id}>{vegName(veg, language)}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="alert-mandi" className={labelClass}>{t('alert.mandi')}</label>
                    <select id="alert-mandi" value={alertMandi} onChange={(e) => setAlertMandi(e.target.value)} className={inputClass}>
                      {mandis.map((mandi) => (
                        <option key={mandi} value={mandi}>{mandiName(mandi, language, t)}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="alert-direction" className={labelClass}>{t('alert.direction')}</label>
                    <select id="alert-direction" value={direction} onChange={(e) => setDirection(e.target.value)} className={inputClass}>
                      <option value="above">{t('alert.above')}</option>
                      <option value="below">{t('alert.below')}</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="alert-target" className={labelClass}>{t('alert.target')}</label>
                    <input
                      id="alert-target"
                      type="number"
                      inputMode="numeric"
                      min="1"
                      max="50000"
                      value={targetPrice}
                      onChange={(e) => setTargetPrice(e.target.value)}
                      className={`${inputClass} font-mono tabular-nums`}
                    />
                  </div>
                  <button type="submit" className="w-full sm:w-auto min-h-[52px] px-4 rounded-full bg-[#147CBD] hover:bg-[#0B5F94] text-white border border-[#5B9CC4] text-sm font-bold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]">
                    {t('alert.add')}
                  </button>
                </form>
                {alertError ? <p role="alert" className="text-sm font-medium text-[#B91C1C] mt-2">{alertError}</p> : null}

                {evaluatedAlerts.length > 0 ? (
                  <ul className="mt-3 divide-y divide-[#DDDDDD] border border-[#DDDDDD] rounded-lg overflow-hidden">
                    {evaluatedAlerts.map((alert) => (
                      <li key={alert.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 bg-[#FFFFFF]">
                        <span className="text-sm text-[#1A1A1A]">
                          <strong>{vegetableLabel(alert.vegetableId)}</strong> · {mandiName(alert.mandi, language, t)} ·{' '}
                          {t(alert.direction === 'below' ? 'alert.below' : 'alert.above')}{' '}
                          <Ltr>{formatINR(alert.targetPrice)}</Ltr>
                          <span className="block text-xs text-[#595959]">
                            {alert.currentPrice
                              ? t('alert.current', { current: `\u2066${formatINR(alert.currentPrice)}\u2069` })
                              : t('alert.waiting')}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteAlert(alert.id)}
                          className="min-h-[48px] px-3 rounded-full border border-[#DDDDDD] text-sm font-semibold text-[#B91C1C] hover:border-[#B91C1C] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
                        >
                          {t('alert.delete')}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-[#595959] mt-3">{t('alert.empty')}</p>
                )}
              </div>
            </div>
          </div>
        </>
      ) : null}
    </section>
  )
}
