import { useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { PRICE_UNITS } from '../utils/units'
import VegetableIcon from './VegetableIcon'

const inputClass =
  'w-full min-h-[52px] px-3 rounded-[4px] bg-[#FFFFFF] border border-[#E4E7EC] text-base sm:text-sm text-[#101828] focus:outline-none focus:border-[#0B2A4A]'
const labelClass = 'block text-sm font-semibold text-[#101828] mb-1.5'

export default function AvailabilityForm({ onSubmitAvailability }) {
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)
  const [hindi, setHindi] = useState('')
  const [english, setEnglish] = useState('')
  const [quantity, setQuantity] = useState('')
  const [unit, setUnit] = useState('quintal')
  const [place, setPlace] = useState('')
  const [farmerName, setFarmerName] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    const qty = Number(quantity)
    if (hindi.trim().length < 2 || !(qty > 0) || place.trim().length < 2) {
      setError(t('avail.error'))
      setSent(false)
      return
    }
    onSubmitAvailability({
      vegetableHindi: hindi.trim(),
      vegetableEnglish: english.trim() || hindi.trim(),
      quantity: qty,
      unit,
      place: place.trim(),
      farmerName: farmerName.trim(),
    })
    setError('')
    setSent(true)
    setHindi('')
    setEnglish('')
    setQuantity('')
    setPlace('')
    setFarmerName('')
  }

  return (
    <section
      aria-label={t('avail.title')}
      className="bg-[#FFFFFF] border border-[#E4E7EC] rounded-[3px] px-3.5 sm:px-4 py-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-base font-bold text-[#0B2A4A]">{t('avail.title')}</h3>
          <p className="text-[11px] text-[#475467] mt-0.5">{t('avail.demoNote')}</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="w-full sm:w-auto min-h-[52px] px-4 rounded-[3px] bg-[#0B2A4A] hover:bg-[#08203A] text-white text-sm font-semibold cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
        >
          + {t('avail.button')}
        </button>
      </div>

      {sent ? (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 rounded-[4px] border border-[#15803D]/40 bg-[#F0F9FF] px-3 py-2.5 text-sm font-semibold text-[#15803D]"
        >
          {t('avail.sent')}
        </p>
      ) : null}

      {open ? (
        <form onSubmit={handleSubmit} className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3" noValidate>
          <div>
            <label htmlFor="avail-veg-hindi" className={`${labelClass} flex items-center gap-2`}>
              <VegetableIcon name={english || hindi} className="w-7 h-7 shrink-0" />
              <span>{t('post.vegHindiName')}</span>
            </label>
            <input
              id="avail-veg-hindi"
              type="text"
              value={hindi}
              onChange={(e) => setHindi(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="avail-veg-english" className={labelClass}>
              {t('post.vegEnglishName')}
            </label>
            <input
              id="avail-veg-english"
              type="text"
              value={english}
              onChange={(e) => setEnglish(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="avail-quantity" className={labelClass}>
              {t('avail.quantity')}
            </label>
            <input
              id="avail-quantity"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className={`${inputClass} font-mono tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="avail-unit" className={labelClass}>
              {t('post.unit')}
            </label>
            <select
              id="avail-unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className={inputClass}
            >
              {PRICE_UNITS.filter((u) => u.id !== 'custom').map((u) => (
                <option key={u.id} value={u.id}>
                  {t(`unit.${u.id}`)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="avail-place" className={labelClass}>
              {t('avail.place')}
            </label>
            <input
              id="avail-place"
              type="text"
              value={place}
              onChange={(e) => setPlace(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="avail-farmer-name" className={labelClass}>
              {t('avail.farmerName')}
            </label>
            <input
              id="avail-farmer-name"
              type="text"
              value={farmerName}
              onChange={(e) => setFarmerName(e.target.value)}
              className={inputClass}
            />
          </div>
          {error ? (
            <p role="alert" className="sm:col-span-2 text-sm font-medium text-[#B91C1C]">
              {error}
            </p>
          ) : null}
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full sm:w-auto min-h-[52px] px-5 rounded-[3px] bg-[#0B2A4A] hover:bg-[#08203A] text-white text-sm font-semibold cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
            >
              {t('avail.submit')}
            </button>
          </div>
        </form>
      ) : null}
    </section>
  )
}
