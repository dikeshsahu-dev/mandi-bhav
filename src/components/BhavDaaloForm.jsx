import { useEffect, useState } from 'react'
import { getTodayISO } from '../data/seedData'
import { useLanguage } from '../i18n/LanguageContext'
import { formatDisplayDate, formatINR } from '../utils/format'
import { formatUpdatedAt, getQuoteModal, validatePriceSubmission } from '../utils/priceTrust'
import { submissionStaleLevel } from '../utils/productTools'
import {
  PRICE_UNITS,
  convertFromPerQuintal,
  convertToPerQuintal,
  getUnit,
  isValidKgPerUnit,
  resolveKgPerUnit,
} from '../utils/units'
import Ltr from './Ltr'
import MandiPicker from './MandiPicker'
import MissingMandiRequest from './MissingMandiRequest'
import { buildRegisteredMandiOptions } from '../utils/mandiOptions'
import VegetableIcon from './VegetableIcon'
import { mandiName, vegName } from '../utils/localizedNames'
import {
  AlertIcon,
  CalendarIcon,
  CheckIcon,
  CloseIcon,
  MapPinIcon,
  ShieldCheckIcon,
  UserIcon,
} from './Icons'

export default function BhavDaaloForm({
  quotes,
  mandis,
  customMandis = [],
  vegetables,
  onAddMandi,
  onAddVegetable,
  prefillVegetableId,
  prefillSubmission,
  submissions = [],
  onCorrectSubmission,
  agentProfile,
  justPublished,
  onDismissPublished,
  onSubmitQuote,
  onGoVerify,
}) {
  const { t, language } = useLanguage()
  const [agentName, setAgentName] = useState(agentProfile?.agentName || '')
  const [vegetableId, setVegetableId] = useState(vegetables[0].id)
  const [mandi, setMandi] = useState(agentProfile?.mandi || mandis[0])
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [modalPrice, setModalPrice] = useState('')
  const [date, setDate] = useState(getTodayISO())
  const [error, setError] = useState('')
  const [unitId, setUnitId] = useState('quintal')
  const [kgPerUnitInput, setKgPerUnitInput] = useState('')
  const [showAddMandi, setShowAddMandi] = useState(false)
  const [showMandiRequest, setShowMandiRequest] = useState(false)
  const [showAddVegetable, setShowAddVegetable] = useState(false)
  const [newVegHindi, setNewVegHindi] = useState('')
  const [newVegEnglish, setNewVegEnglish] = useState('')

  useEffect(() => {
    if (prefillVegetableId && vegetables.some((v) => v.id === prefillVegetableId)) {
      setVegetableId(prefillVegetableId)
    }
  }, [prefillVegetableId, vegetables])

  useEffect(() => {
    if (!prefillSubmission) return
    setVegetableId(prefillSubmission.vegetableId)
    setMandi(prefillSubmission.mandi)
    setUnitId('quintal')
    setKgPerUnitInput('')
    setMinPrice(String(prefillSubmission.minPrice))
    setModalPrice(String(prefillSubmission.modalPrice))
    setMaxPrice(String(prefillSubmission.maxPrice))
    setError('')
  }, [prefillSubmission])

  const selectedVeg = vegetables.find((v) => v.id === vegetableId) || vegetables[0]
  const currentQuote = quotes.find(
    (q) => q.vegetableId === vegetableId && q.mandi === mandi,
  )

  const kgPerUnit = resolveKgPerUnit(unitId, kgPerUnitInput)
  const converted = {
    minPrice: convertToPerQuintal(minPrice, kgPerUnit),
    modalPrice: convertToPerQuintal(modalPrice, kgPerUnit),
    maxPrice: convertToPerQuintal(maxPrice, kgPerUnit),
  }
  const hasPreview =
    unitId !== 'quintal' &&
    [converted.minPrice, converted.modalPrice, converted.maxPrice].every(
      (value) => Number.isFinite(value) && value > 0,
    )

  const handleUseCurrentAsHint = () => {
    if (!currentQuote) return
    setMinPrice(String(convertFromPerQuintal(currentQuote.minPrice, kgPerUnit)))
    setMaxPrice(String(convertFromPerQuintal(currentQuote.maxPrice, kgPerUnit)))
    setModalPrice(String(convertFromPerQuintal(getQuoteModal(currentQuote), kgPerUnit)))
    setError('')
  }

  const registeredMandiOptions = buildRegisteredMandiOptions({ customMandis })

  const handlePickRegisteredMandi = (option) => {
    if (!mandis.some((m) => m.toLowerCase() === option.name.toLowerCase())) {
      const added = onAddMandi?.({ name: option.name, place: option.district || '' })
      if (!added) {
        setError(t('post.duplicateMandi'))
        return
      }
    }
    setMandi(option.name)
    setShowAddMandi(false)
    setError('')
  }

  const handleAddVegetable = () => {
    const hindi = newVegHindi.trim()
    const english = newVegEnglish.trim()
    if (hindi.length < 2 || english.length < 2) {
      setError(t('post.duplicateVegetable'))
      return
    }
    const added = onAddVegetable?.({ hindi, english })
    if (!added) {
      setError(t('post.duplicateVegetable'))
      return
    }
    setVegetableId(added.id)
    setNewVegHindi('')
    setNewVegEnglish('')
    setShowAddVegetable(false)
    setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!agentProfile?.isVerified) {
      setError(t('post.verifyRequiredTitle'))
      return
    }
    if (!isValidKgPerUnit(unitId, kgPerUnitInput)) {
      setError(t('post.errorUnitKg'))
      return
    }
    const result = validatePriceSubmission({
      agentName,
      minPrice: converted.minPrice,
      modalPrice: converted.modalPrice,
      maxPrice: converted.maxPrice,
      date,
      todayISO: getTodayISO(),
      currentModal: currentQuote ? getQuoteModal(currentQuote) : null,
    })
    if (!result.ok) {
      if (result.errorCode === 'abnormal') {
        setError(
          t('post.abnormalWarning', {
            entered: `\u2066${formatINR(result.enteredModal)}\u2069`,
            current: `\u2066${formatINR(result.currentModal)}\u2069`,
            pct: result.deviationPct,
          }),
        )
      } else {
        const errorKeys = {
          name: 'post.errorName',
          prices: 'post.errorPrices',
          range: 'post.errorRange',
          modalRange: 'post.errorModalRange',
          date: 'post.errorDate',
          futureDate: 'post.errorFutureDate',
        }
        setError(t(errorKeys[result.errorCode] || 'post.errorPrices'))
      }
      return
    }

    setError('')
    onSubmitQuote({
      agentName: result.values.agentName,
      vegetableId,
      mandi,
      minPrice: result.values.minPrice,
      modalPrice: result.values.modalPrice,
      maxPrice: result.values.maxPrice,
      date: result.values.date,
      isVerified: Boolean(agentProfile?.isVerified),
      verifiedIdLabel: agentProfile?.maskedId || 'Unverified Post',
      sourceUnit:
        unitId === 'quintal'
          ? null
          : { unit: unitId, kgPerUnit, enteredModal: Number(modalPrice) },
    })
  }

  return (
    <section aria-label={t('post.heading')} className="max-w-2xl mx-auto space-y-4">
      <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-[3px] p-3.5 sm:p-5">
        <span className="section-label block">{t('tab.post')}</span>
        <h2 className="font-serif text-2xl font-bold tracking-[-0.02em] text-[#111827] mt-1">
          {t('post.heading')}
        </h2>
        <p className="text-xs text-[#57534E] mt-1">{t('post.sub')}</p>
      </div>

      {justPublished ? (
        <div
          role="status"
          aria-live="polite"
          className="success-banner bg-[#111827] text-white rounded-[3px] px-4 py-3 flex items-center justify-between gap-3 border border-[#111827]"
        >
          <div className="text-sm leading-relaxed">
            <span className="font-mono text-[10px] uppercase tracking-wider text-white block font-semibold">
              {t('post.publishedTitle')}
            </span>
            <span className="mt-0.5 block">
              {t('post.publishedBody', {
                veg: vegName(
                  vegetables.find((v) => v.id === justPublished.vegetableId) || justPublished.vegLabel,
                  language,
                ),
                mandi: mandiName(justPublished.mandi, language, t),
                range: `\u2066${formatINR(justPublished.minPrice)}–${formatINR(justPublished.maxPrice)}\u2069`,
              })}
            </span>
          </div>
          <button
            type="button"
            onClick={onDismissPublished}
            aria-label={t('post.dismiss')}
            className="min-w-[48px] min-h-[48px] inline-flex items-center justify-center rounded-[4px] text-white/85 hover:text-white hover:bg-[#1F2937] cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>
      ) : null}

      {agentProfile?.isVerified ? (
        <div className="bg-[#111827] text-white rounded-[3px] p-4 border border-[#111827] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-[4px] bg-[#1F2937] border border-white/20 flex items-center justify-center shrink-0">
              <ShieldCheckIcon className="w-5 h-5 text-[#111827]" />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-wider font-semibold text-white">
                VERIFIED MANDI AGENT &middot; सत्यापित एजेंट
              </p>
              <p className="text-xs text-white font-medium mt-0.5 break-words">
                {agentProfile.agentName} &middot;{' '}
                <span className="font-mono tabular-nums">{agentProfile.maskedId}</span>
              </p>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-[4px] bg-[#111827] text-white font-mono text-[10px] font-semibold shrink-0">
            VERIFIED
          </span>
        </div>
      ) : (
        <div className="bg-[#FFFFFF] border-s-4 border-s-[#B91C1C] border-y border-e border-[#E5E0D5] rounded-[3px] p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertIcon className="w-4 h-4 text-[#B91C1C] mt-0.5 shrink-0" />
            <div className="text-xs text-[#111827] leading-snug">
              <span className="font-semibold block">{t('post.verifyRequiredTitle')}</span>
              <span className="text-[11px] text-[#57534E]">
                {t('post.verifyRequiredBody')}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoVerify}
            className="min-h-[52px] px-3 rounded-[3px] bg-[#FACC15] hover:bg-[#EAB308] text-[#111827] border border-[#111827] text-sm font-semibold shrink-0 cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
          >
            {t('tab.verify')}
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-[#FFFFFF] rounded-[3px] border border-[#E5E0D5] p-5 space-y-4"
        noValidate
      >
        <fieldset disabled={!agentProfile?.isVerified} className="space-y-4 min-w-0">
        <div>
          <label
            htmlFor="agent-name-input"
            className="flex items-center gap-1.5 text-xs font-semibold text-[#111827] mb-1.5"
          >
            <UserIcon className="w-3.5 h-3.5 text-[#111827]" />
            <span>{t('post.agentName')}</span>
          </label>
          <input
            id="agent-name-input"
            type="text"
            value={agentName}
            onChange={(e) => setAgentName(e.target.value)}
            placeholder="e.g. Rajesh Verma"
            className="w-full min-h-[52px] px-3.5 rounded-[4px] bg-[#FFFBEB] border border-[#E5E0D5] text-sm font-medium text-[#111827] placeholder:text-[#57534E] focus:outline-none focus:border-[#111827] focus:bg-[#FFFFFF]"
          />
        </div>
        </fieldset>

        <div>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-[#111827] mb-1.5">
            <MapPinIcon className="w-3.5 h-3.5 text-[#111827]" />
            <span>{t('post.mandiChoose')}</span>
          </span>
          <div className="flex flex-wrap gap-2">
            {mandis.map((m) => {
              const active = mandi === m
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMandi(m)}
                  className={`min-h-[48px] px-2 rounded-[4px] text-xs font-semibold border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827] ${
                    active
                      ? 'bg-[#111827] text-[#FACC15] border-[#111827]'
                      : 'bg-[#FFFBEB] text-[#111827] border-[#E5E0D5] hover:border-[#111827]'
                  }`}
                >
                  {mandiName(m, language, t)}
                  {customMandis.some((custom) => custom.name === m) ? (
                    <span className="block text-[9px] font-medium opacity-80">{t('post.userAdded')}</span>
                  ) : null}
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => setShowAddMandi((value) => !value)}
              aria-expanded={showAddMandi}
              className="min-h-[48px] px-3 rounded-[4px] text-xs font-semibold border border-dashed border-[#111827] text-[#111827] bg-[#FFFFFF] hover:bg-[#FFFBEB] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
            >
              + {t('post.addMandi')}
            </button>
          </div>
          {showAddMandi ? (
            <div className="mt-3 rounded-[3px] border border-[#E5E0D5] bg-[#FFFBEB] p-3 space-y-3">
              <MandiPicker
                idPrefix="bhav-add-mandi"
                options={registeredMandiOptions}
                value={mandi}
                onSelect={handlePickRegisteredMandi}
                onMissingMandi={() => setShowMandiRequest((value) => !value)}
              />
              {showMandiRequest ? (
                <MissingMandiRequest defaultRole="agent" idPrefix="bhav-mandi-request" />
              ) : null}
              <button type="button" onClick={() => setShowAddMandi(false)} className="w-full sm:w-auto min-h-[52px] px-4 rounded-[3px] border border-[#E5E0D5] bg-[#FFFFFF] text-sm font-semibold text-[#111827] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]">
                {t('post.cancel')}
              </button>
            </div>
          ) : null}
        </div>

        <fieldset disabled={!agentProfile?.isVerified} className="space-y-4 min-w-0">
        <div>
          <label
            htmlFor="veg-select"
            className="flex items-center gap-2 text-xs font-semibold text-[#111827] mb-1.5"
          >
            <VegetableIcon vegetable={selectedVeg} className="w-7 h-7 shrink-0" />
            <span>{t('post.vegChoose')}</span>
          </label>
          <select
            id="veg-select"
            value={vegetableId}
            onChange={(e) => setVegetableId(e.target.value)}
            className="w-full min-h-[52px] px-3.5 rounded-[4px] bg-[#FFFBEB] border border-[#E5E0D5] text-sm font-medium text-[#111827] focus:outline-none focus:border-[#111827] focus:bg-[#FFFFFF]"
          >
            {vegetables.map((veg) => (
              <option key={veg.id} value={veg.id}>
                {veg.code} — {vegName(veg, language)}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setShowAddVegetable((value) => !value)}
            aria-expanded={showAddVegetable}
            className="mt-2 min-h-[48px] px-3 rounded-[4px] text-xs font-semibold border border-dashed border-[#111827] text-[#111827] bg-[#FFFFFF] hover:bg-[#FFFBEB] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
          >
            + {t('post.addVegetable')}
          </button>
          {showAddVegetable ? (
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-[3px] border border-[#E5E0D5] bg-[#FFFBEB] p-3">
              <div>
                <label htmlFor="new-veg-hindi" className="block text-xs font-semibold text-[#111827] mb-1.5">
                  {t('post.vegHindiName')}
                </label>
                <input
                  id="new-veg-hindi"
                  type="text"
                  value={newVegHindi}
                  onChange={(e) => setNewVegHindi(e.target.value)}
                  className="w-full min-h-[52px] px-3 rounded-[4px] bg-[#FFFFFF] border border-[#E5E0D5] text-base sm:text-sm text-[#111827] focus:outline-none focus:border-[#111827]"
                />
              </div>
              <div>
                <label htmlFor="new-veg-english" className="block text-xs font-semibold text-[#111827] mb-1.5">
                  {t('post.vegEnglishName')}
                </label>
                <input
                  id="new-veg-english"
                  type="text"
                  value={newVegEnglish}
                  onChange={(e) => setNewVegEnglish(e.target.value)}
                  className="w-full min-h-[52px] px-3 rounded-[4px] bg-[#FFFFFF] border border-[#E5E0D5] text-base sm:text-sm text-[#111827] focus:outline-none focus:border-[#111827]"
                />
              </div>
              <div className="flex gap-2 sm:col-span-2">
                <button type="button" onClick={handleAddVegetable} className="flex-1 sm:flex-none min-h-[52px] px-4 rounded-[3px] bg-[#FACC15] hover:bg-[#EAB308] text-[#111827] border border-[#111827] text-sm font-semibold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]">
                  {t('post.saveAdd')}
                </button>
                <button type="button" onClick={() => setShowAddVegetable(false)} className="flex-1 sm:flex-none min-h-[52px] px-4 rounded-[3px] border border-[#E5E0D5] bg-[#FFFFFF] text-sm font-semibold text-[#111827] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]">
                  {t('post.cancel')}
                </button>
              </div>
            </div>
          ) : null}

          {currentQuote ? (
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#57534E]">
              <span>
                {t('post.currentModal')} ({mandiName(mandi, language, t)}):{' '}
                <strong className="font-mono text-[#111827] tabular-nums">
                  <Ltr>{formatINR(getQuoteModal(currentQuote))}</Ltr> {t('common.perQuintal')}
                </strong>
              </span>
              <button
                type="button"
                onClick={handleUseCurrentAsHint}
                className="min-h-[48px] px-2 font-mono font-semibold text-[#111827] hover:underline cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827] rounded-[4px]"
              >
                {t('post.copyCurrent')}
              </button>
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="price-unit-select" className="block text-xs font-semibold text-[#111827] mb-1.5">
              {t('post.unit')}
            </label>
            <select
              id="price-unit-select"
              value={unitId}
              onChange={(e) => {
                setUnitId(e.target.value)
                setKgPerUnitInput('')
              }}
              className="w-full min-h-[52px] px-3.5 rounded-[4px] bg-[#FFFBEB] border border-[#E5E0D5] text-sm font-medium text-[#111827] focus:outline-none focus:border-[#111827] focus:bg-[#FFFFFF]"
            >
              {PRICE_UNITS.map((unit) => (
                <option key={unit.id} value={unit.id}>
                  {t(`unit.${unit.id}`)}
                </option>
              ))}
            </select>
          </div>
          {!getUnit(unitId).kgPerUnit ? (
            <div>
              <label htmlFor="kg-per-unit-input" className="block text-xs font-semibold text-[#111827] mb-1.5">
                {t(unitId === 'dozen' ? 'post.kgPerDozen' : 'post.kgPerUnit')}
              </label>
              <input
                id="kg-per-unit-input"
                type="number"
                inputMode="decimal"
                min="0.1"
                max="1000"
                step="0.1"
                value={kgPerUnitInput}
                placeholder={String(getUnit(unitId).defaultKgPerUnit)}
                onChange={(e) => setKgPerUnitInput(e.target.value)}
                className="w-full min-h-[52px] px-3.5 rounded-[4px] bg-[#FFFBEB] border border-[#E5E0D5] font-mono text-sm font-semibold text-[#111827] tabular-nums focus:outline-none focus:border-[#111827] focus:bg-[#FFFFFF]"
              />
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="min-price-input"
              className="block text-xs font-semibold text-[#111827] mb-1.5"
            >
              {t('post.minPrice').split('(')[0]} ({t(`unit.${unitId}`)})
            </label>
            <input
              id="min-price-input"
              type="number"
              inputMode="numeric"
              min="1"
              max="50000"
              step="1"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="e.g. 2400"
              className="w-full min-h-[52px] px-3.5 rounded-[4px] bg-[#FFFBEB] border border-[#E5E0D5] font-mono text-base font-bold text-[#111827] tabular-nums placeholder:text-[#57534E] placeholder:text-sm placeholder:font-normal focus:outline-none focus:border-[#111827] focus:bg-[#FFFFFF]"
            />
          </div>

          <div>
            <label
              htmlFor="max-price-input"
              className="block text-xs font-semibold text-[#111827] mb-1.5"
            >
              {t('post.maxPrice').split('(')[0]} ({t(`unit.${unitId}`)})
            </label>
            <input
              id="max-price-input"
              type="number"
              inputMode="numeric"
              min="1"
              max="50000"
              step="1"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="e.g. 3200"
              className="w-full min-h-[52px] px-3.5 rounded-[4px] bg-[#FFFBEB] border border-[#E5E0D5] font-mono text-base font-bold text-[#111827] tabular-nums placeholder:text-[#57534E] placeholder:text-sm placeholder:font-normal focus:outline-none focus:border-[#111827] focus:bg-[#FFFFFF]"
            />
          </div>
          <div>
            <label
              htmlFor="modal-price-input"
              className="block text-xs font-semibold text-[#111827] mb-1.5"
            >
              {t('post.modalPrice').split('(')[0]} ({t(`unit.${unitId}`)})
            </label>
            <input
              id="modal-price-input"
              type="number"
              inputMode="numeric"
              min="1"
              max="50000"
              step="1"
              value={modalPrice}
              onChange={(e) => setModalPrice(e.target.value)}
              placeholder="e.g. 2800"
              aria-describedby={error ? 'bhav-form-error' : undefined}
              className="w-full min-h-[52px] px-3.5 rounded-[4px] bg-[#FFFBEB] border border-[#E5E0D5] font-mono text-base font-bold text-[#111827] tabular-nums placeholder:text-[#57534E] placeholder:text-sm placeholder:font-normal focus:outline-none focus:border-[#111827] focus:bg-[#FFFFFF]"
            />
          </div>
        </div>

        {hasPreview ? (
          <p role="status" aria-live="polite" className="rounded-[4px] border border-[#15803D]/40 bg-[#FFFBEB] px-3 py-2.5 text-sm font-medium text-[#111827]">
            {t('post.convertedPreview', {
              range: `\u2066${formatINR(converted.minPrice)} – ${formatINR(converted.modalPrice)} – ${formatINR(converted.maxPrice)}\u2069`,
            })}{' '}
            {t('common.perQuintal')}
          </p>
        ) : null}

        <div>
          <label
            htmlFor="bhav-date-input"
            className="flex items-center gap-1.5 text-xs font-semibold text-[#111827] mb-1.5"
          >
            <CalendarIcon className="w-3.5 h-3.5 text-[#111827]" />
            <span>{t('post.date')}</span>
          </label>
          <input
            id="bhav-date-input"
            type="date"
            value={date}
            max={getTodayISO()}
            onChange={(e) => setDate(e.target.value)}
            className="w-full min-h-[52px] px-3.5 rounded-[4px] bg-[#FFFBEB] border border-[#E5E0D5] font-mono text-sm text-[#111827] tabular-nums focus:outline-none focus:border-[#111827] focus:bg-[#FFFFFF]"
          />
          <p className="text-[11px] text-[#57534E] mt-1.5">
            {t('post.selectedDate')}: <Ltr>{formatDisplayDate(date)}</Ltr>
          </p>
        </div>

        {error ? (
          <div
            id="bhav-form-error"
            role="alert"
            className="bg-[#FFFBEB] border border-[#B91C1C] text-[#B91C1C] text-xs font-medium rounded-[4px] px-3 py-2.5"
          >
            {error}
          </div>
        ) : null}

        <button
          type="submit"
          className="w-full min-h-[52px] px-4 rounded-[3px] bg-[#FACC15] hover:bg-[#EAB308] active:bg-[#FACC15] text-[#111827] border border-[#111827] font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#111827] focus:ring-offset-2"
        >
          <CheckIcon className="w-4 h-4" />
          <span>
            {agentProfile?.isVerified
              ? `${t('tab.post')}: ${vegName(selectedVeg, language)}`
              : t('post.verifyRequiredTitle')}
          </span>
        </button>
        </fieldset>
      </form>

      <div className="mt-6 pt-5 border-t border-[#E5E0D5]">
        <span className="section-label block">{t('submissions.title')}</span>
        {submissions.length === 0 ? (
          <p className="text-sm text-[#57534E] mt-2">{t('submissions.empty')}</p>
        ) : (
          <ul className="mt-3 divide-y divide-[#E5E0D5] border border-[#E5E0D5] rounded-[3px] overflow-hidden">
            {submissions.map((submission) => {
              const staleLevel = submissionStaleLevel(submission)
              return (
                <li key={submission.id} className="px-3 py-3 bg-[#FFFFFF] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm text-[#111827] min-w-0">
                    <strong>{vegName(vegetables.find((v) => v.id === submission.vegetableId) || submission.vegetableLabel || submission.vegetableId, language)}</strong> · {mandiName(submission.mandi, language, t)}
                    <span className="block text-xs text-[#57534E] mt-0.5">
                      <Ltr>{formatINR(submission.minPrice)}–{formatINR(submission.maxPrice)}</Ltr>
                      {' · '}{t('compare.modal')} <Ltr>{formatINR(submission.modalPrice)}</Ltr>
                      {' · '}{t('submissions.submittedAt')} <Ltr>{formatUpdatedAt(submission.submittedAt)}</Ltr>
                    </span>
                    <span className={`inline-flex mt-1.5 px-2 py-1 rounded-[4px] border font-mono text-[10px] font-semibold ${staleLevel === 'fresh' ? 'border-[#15803D] text-[#15803D] bg-[#FFFBEB]' : 'border-[#B91C1C] text-[#B91C1C] bg-[#FFFFFF]'}`}>
                      {t(staleLevel === 'fresh' ? 'submissions.fresh' : staleLevel === 'stale' ? 'submissions.stale' : 'submissions.expired')}
                    </span>
                    {staleLevel !== 'fresh' ? (
                      <span className="block text-xs font-medium text-[#B91C1C] mt-1">{t('submissions.warning')}</span>
                    ) : null}
                  </span>
                  <button
                    type="button"
                    onClick={() => onCorrectSubmission?.(submission)}
                    className="min-h-[48px] px-3 rounded-[3px] border border-[#111827] text-sm font-semibold text-[#111827] hover:bg-[#FFFBEB] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
                  >
                    {t('submissions.correct')}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
