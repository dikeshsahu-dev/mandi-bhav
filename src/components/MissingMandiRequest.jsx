import { useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { formatUpdatedAt } from '../utils/priceTrust'
import {
  addMandiRequest,
  loadMandiRequests,
  mandiRequestMailtoUrl,
  mandiRequestWhatsappUrl,
} from '../utils/mandiRequests'
import Ltr from './Ltr'

const inputClass =
  'w-full min-h-[52px] px-3 rounded-[4px] bg-[#FFFFFF] border border-[#E4E7EC] text-base sm:text-sm text-[#101828] placeholder:text-[#475467] focus:outline-none focus:border-[#0B2A4A]'
const labelClass = 'block text-xs font-semibold text-[#101828] mb-1.5'

/**
 * "Kya aapki mandi isme added nahi hai?" request form.
 * Farmer, agent or visitor fills the place details; the request is saved on
 * this device with status "bheja gaya / jaanch me hai" and can be sent to
 * the developer by WhatsApp share or email compose.
 */
export default function MissingMandiRequest({ defaultRole = 'farmer', idPrefix = 'mandi-request' }) {
  const { t } = useLanguage()
  const [requests, setRequests] = useState(() => loadMandiRequests())
  const [form, setForm] = useState({
    mandiName: '',
    place: '',
    district: '',
    state: 'Chhattisgarh',
    role: ['farmer', 'agent', 'visitor'].includes(defaultRole) ? defaultRole : 'farmer',
    requesterName: '',
    mobile: '',
    note: '',
  })
  const [error, setError] = useState('')
  const [lastSent, setLastSent] = useState(null)

  const setField = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }))

  const handleSubmit = (event) => {
    event.preventDefault()
    const result = addMandiRequest(requests, form)
    if (!result.ok) {
      const errorKeys = {
        mandiName: 'mandiRequest.errorMandiName',
        place: 'mandiRequest.errorPlace',
        district: 'mandiRequest.errorDistrict',
        mobile: 'mandiRequest.errorMobile',
      }
      setError(t(errorKeys[result.errorCode] || 'mandiRequest.errorMandiName'))
      return
    }
    setError('')
    setRequests(result.requests)
    setLastSent(result.request)
    setForm((current) => ({
      ...current,
      mandiName: '',
      place: '',
      district: '',
      note: '',
    }))
  }

  return (
    <div className="rounded-[3px] border border-[#0B2A4A]/40 bg-[#E0F2FE] p-3.5 sm:p-4 space-y-3">
      <div>
        <h4 className="font-serif text-lg font-bold text-[#0B2A4A]">
          {t('mandiRequest.title')}
        </h4>
        <p className="text-xs text-[#475467] mt-1">{t('mandiRequest.sub')}</p>
      </div>

      {lastSent ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-[3px] border border-[#15803D] bg-[#FFFFFF] px-3 py-3 space-y-2"
        >
          <p className="text-sm font-bold text-[#15803D]">{t('mandiRequest.successTitle')}</p>
          <p className="text-sm text-[#101828]">
            {t('mandiRequest.successBody', { mandi: lastSent.mandiName })}
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <a
              href={mandiRequestWhatsappUrl(lastSent)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center min-h-[52px] px-3 rounded-[3px] bg-[#0B2A4A] text-white text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
            >
              {t('mandiRequest.sendWhatsApp')}
            </a>
            <a
              href={mandiRequestMailtoUrl(lastSent)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center min-h-[52px] px-3 rounded-[3px] border border-[#0B2A4A] bg-[#FFFFFF] text-sm font-bold text-[#0B2A4A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
            >
              {t('mandiRequest.sendEmail')}
            </a>
          </div>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor={`${idPrefix}-name`} className={labelClass}>
            {t('post.mandiName')}
          </label>
          <input
            id={`${idPrefix}-name`}
            type="text"
            value={form.mandiName}
            onChange={setField('mandiName')}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`${idPrefix}-place`} className={labelClass}>
            {t('mandiRequest.place')}
          </label>
          <input
            id={`${idPrefix}-place`}
            type="text"
            value={form.place}
            onChange={setField('place')}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`${idPrefix}-district`} className={labelClass}>
            {t('mandiRequest.district')}
          </label>
          <input
            id={`${idPrefix}-district`}
            type="text"
            value={form.district}
            onChange={setField('district')}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`${idPrefix}-state`} className={labelClass}>
            {t('mandiRequest.state')}
          </label>
          <input
            id={`${idPrefix}-state`}
            type="text"
            value={form.state}
            onChange={setField('state')}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`${idPrefix}-role`} className={labelClass}>
            {t('mandiRequest.role')}
          </label>
          <select
            id={`${idPrefix}-role`}
            value={form.role}
            onChange={setField('role')}
            className={inputClass}
          >
            <option value="farmer">{t('mandiRequest.roleFarmer')}</option>
            <option value="agent">{t('mandiRequest.roleAgent')}</option>
            <option value="visitor">{t('mandiRequest.roleVisitor')}</option>
          </select>
        </div>
        <div>
          <label htmlFor={`${idPrefix}-your-name`} className={labelClass}>
            {t('mandiRequest.yourName')}
          </label>
          <input
            id={`${idPrefix}-your-name`}
            type="text"
            value={form.requesterName}
            onChange={setField('requesterName')}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`${idPrefix}-mobile`} className={labelClass}>
            {t('mandiRequest.mobile')}
          </label>
          <input
            id={`${idPrefix}-mobile`}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={form.mobile}
            onChange={setField('mobile')}
            placeholder="98765 43210"
            className={`${inputClass} font-mono tabular-nums`}
          />
        </div>
        <div>
          <label htmlFor={`${idPrefix}-note`} className={labelClass}>
            {t('mandiRequest.note')}
          </label>
          <input
            id={`${idPrefix}-note`}
            type="text"
            value={form.note}
            onChange={setField('note')}
            className={inputClass}
          />
        </div>

        {error ? (
          <p
            role="alert"
            className="sm:col-span-2 rounded-[4px] border border-[#B91C1C] bg-[#FFFFFF] px-3 py-2.5 text-xs font-medium text-[#B91C1C]"
          >
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          className="sm:col-span-2 w-full min-h-[52px] px-4 rounded-[3px] bg-[#0B2A4A] hover:bg-[#08203A] text-white text-sm font-bold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
        >
          {t('mandiRequest.submit')}
        </button>
      </form>

      <p className="text-xs text-[#475467] leading-relaxed">{t('mandiRequest.demoNote')}</p>

      <div>
        <span className="section-label block">{t('mandiRequest.myRequests')}</span>
        {requests.length === 0 ? (
          <p className="text-sm text-[#475467] mt-2">{t('mandiRequest.empty')}</p>
        ) : (
          <ul className="mt-2 divide-y divide-[#E4E7EC] border border-[#E4E7EC] rounded-[3px] overflow-hidden bg-[#FFFFFF]">
            {requests.map((request) => (
              <li key={request.id} className="px-3 py-2.5">
                <p className="text-sm font-bold text-[#101828]">
                  {request.mandiName}
                  <span className="font-medium text-[#475467]">
                    {' · '}
                    {request.place}, {request.district}, {request.state}
                  </span>
                </p>
                <p className="text-xs text-[#475467] mt-0.5">
                  {t(
                    request.role === 'agent'
                      ? 'mandiRequest.roleAgent'
                      : request.role === 'visitor'
                        ? 'mandiRequest.roleVisitor'
                        : 'mandiRequest.roleFarmer',
                  )}
                  {' · '}
                  <Ltr>{formatUpdatedAt(request.createdAt)}</Ltr>
                </p>
                <span className="inline-flex mt-1.5 px-2 py-1 rounded-[4px] border border-[#15803D] text-[#15803D] bg-[#F0F9FF] font-mono text-[10px] font-semibold">
                  {t('mandiRequest.statusSent')}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
