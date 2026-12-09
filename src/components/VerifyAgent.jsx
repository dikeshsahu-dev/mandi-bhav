import { useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { mandiName } from '../utils/localizedNames'
import { formatDateDMY, maskGovId } from '../utils/format'
import Ltr from './Ltr'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  IdCardIcon,
  KeyIcon,
  RotateCcwIcon,
  ShieldCheckIcon,
} from './Icons'

const STEPS = [
  { id: 1, label: 'ID Details' },
  { id: 2, label: 'Demo OTP' },
  { id: 3, label: 'Verified' },
]

export default function VerifyAgent({ mandis,
  agentProfile,
  onSaveVerifiedAgent,
  onClearVerifiedAgent,
  onGoPost,
}) {
  const { t, language } = useLanguage()
  const [step, setStep] = useState(agentProfile?.isVerified ? 3 : 1)
  const [agentName, setAgentName] = useState(agentProfile?.agentName || '')
  const [mandi, setMandi] = useState(agentProfile?.mandi || mandis[0])
  const [idType, setIdType] = useState(agentProfile?.idType || 'aadhaar')
  const [govIdInput, setGovIdInput] = useState('')
  const [otpInput, setOtpInput] = useState('')
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState('')

  const effectiveStep = agentProfile?.isVerified ? 3 : step
  const previewMaskedId = maskGovId(idType, govIdInput)

  const handleFillDemoId = () => {
    if (!agentName.trim()) {
      setAgentName('Rajesh Verma')
    }
    setGovIdInput(idType === 'aadhaar' ? '4512 8890 1234' : 'CG-BH-2026-4812')
    setError('')
  }

  const handleStep1Next = (e) => {
    e.preventDefault()
    if (agentName.trim().length < 2) {
      setError(t('verify.nameError'))
      return
    }
    if (idType === 'aadhaar') {
      const digits = govIdInput.replace(/\D/g, '')
      if (digits.length !== 12) {
        setError(t('verify.aadhaarError'))
        return
      }
    } else {
      const compact = govIdInput.replace(/\s+/g, '')
      if (compact.length < 6) {
        setError(t('verify.licenseError'))
        return
      }
    }
    setError('')
    setStep(2)
  }

  const handleStep2Verify = (e) => {
    e.preventDefault()
    if (otpInput.trim() !== '1234') {
      setError(t('verify.otpError'))
      return
    }
    if (!consent) {
      setError(t('verify.consentError'))
      return
    }
    setError('')
    const profile = {
      isVerified: true,
      agentName: agentName.trim(),
      mandi,
      idType,
      maskedId: previewMaskedId,
      verifiedAt: formatDateDMY(),
    }
    onSaveVerifiedAgent(profile)
    setStep(3)
  }

  const handleResetVerification = () => {
    onClearVerifiedAgent()
    setAgentName('')
    setGovIdInput('')
    setOtpInput('')
    setConsent(false)
    setError('')
    setStep(1)
  }

  return (
    <section aria-label={t('verify.heading')} className="max-w-2xl mx-auto space-y-4">
      <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-[3px] p-3.5 sm:p-5">
        <span className="section-label block">{t('tab.verify')}</span>
        <h2 className="font-serif text-2xl font-bold tracking-[-0.02em] text-[#111827] mt-1">
          {t('verify.heading')}
        </h2>
        <p className="text-xs text-[#57534E] mt-1">{t('verify.sub')}</p>
      </div>

      <div className="bg-[#FFFBEB] border border-[#111827] rounded-[3px] px-4 py-3 text-xs text-[#111827]">
        <strong className="font-mono uppercase tracking-wider text-[11px] mr-1.5">DEMO FLOW:</strong>
        Offline simulated check. Only a masked ID string is stored in your browser&apos;s local storage.
      </div>

      <div className="bg-[#FFFFFF] rounded-[3px] border border-[#E5E0D5] p-3">
        <div className="grid grid-cols-3 gap-2">
          {STEPS.map((s) => {
            const completed = effectiveStep > s.id || (effectiveStep === 3 && s.id === 3)
            const current = effectiveStep === s.id
            return (
              <div
                key={s.id}
                className={`rounded-[4px] px-3 py-2 border text-center transition-colors ${
                  completed
                    ? 'bg-[#111827] text-[#FACC15] border-[#111827]'
                    : current
                      ? 'bg-[#FFFBEB] text-[#111827] border-[#111827]'
                      : 'bg-[#FFFBEB] text-[#57534E] border-[#E5E0D5]'
                }`}
              >
                <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider">
                  Step {s.id}
                </span>
                <span className="block text-xs font-semibold mt-0.5">{s.label}</span>
              </div>
            )
          })}
        </div>
      </div>

      {effectiveStep === 1 ? (
        <form
          onSubmit={handleStep1Next}
          className="bg-[#FFFFFF] rounded-[3px] border border-[#E5E0D5] p-5 space-y-4"
          noValidate
        >
          <div>
            <label
              htmlFor="verify-agent-name"
              className="block text-xs font-semibold text-[#111827] mb-1.5"
            >
              Agent Full Name &middot; पूरा नाम
            </label>
            <input
              id="verify-agent-name"
              type="text"
              value={agentName}
              onChange={(e) => setAgentName(e.target.value)}
              placeholder="e.g. Rajesh Verma"
              className="w-full min-h-[52px] px-3.5 rounded-[4px] bg-[#FFFBEB] border border-[#E5E0D5] text-sm font-medium text-[#111827] focus:outline-none focus:border-[#111827] focus:bg-[#FFFFFF]"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#111827] mb-1.5">
              Primary Mandi &middot; मुख्य मंडी
            </span>
            <div className="grid grid-cols-3 gap-2">
              {mandis.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMandi(m)}
                  className={`min-h-[52px] px-1 rounded-[4px] text-[13px] leading-tight font-semibold border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827] ${
                    mandi === m
                      ? 'bg-[#111827] text-[#FACC15] border-[#111827]'
                      : 'bg-[#FFFBEB] text-[#111827] border-[#E5E0D5] hover:border-[#111827]'
                  }`}
                >
                  {mandiName(m, language, t)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#111827] mb-1.5">
              Government ID Type &middot; पहचान पत्र चुनें
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setIdType('aadhaar')
                  setGovIdInput('')
                  setError('')
                }}
                className={`min-h-[52px] px-2 rounded-[4px] text-[13px] leading-tight font-semibold border flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827] ${
                  idType === 'aadhaar'
                    ? 'bg-[#111827] text-[#FACC15] border-[#111827]'
                    : 'bg-[#FFFBEB] text-[#111827] border-[#E5E0D5] hover:border-[#111827]'
                }`}
              >
                <IdCardIcon className="w-4 h-4" />
                <span>{t('verify.aadhaarCard')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIdType('license')
                  setGovIdInput('')
                  setError('')
                }}
                className={`min-h-[52px] px-2 rounded-[4px] text-[13px] leading-tight font-semibold border flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827] ${
                  idType === 'license'
                    ? 'bg-[#111827] text-[#FACC15] border-[#111827]'
                    : 'bg-[#FFFBEB] text-[#111827] border-[#E5E0D5] hover:border-[#111827]'
                }`}
              >
                <ShieldCheckIcon className="w-4 h-4" />
                <span>{t('verify.mandiLicense')}</span>
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="gov-id-input" className="text-xs font-semibold text-[#111827]">
                {idType === 'aadhaar' ? `${t('verify.aadhaarCard')} (12)` : `${t('verify.mandiLicense')}`}
              </label>
              <button
                type="button"
                onClick={handleFillDemoId}
                className="font-mono text-[11px] font-semibold text-[#111827] hover:underline cursor-pointer"
              >
                Fill Demo ID
              </button>
            </div>
            <input
              id="gov-id-input"
              type="text"
              value={govIdInput}
              onChange={(e) => setGovIdInput(e.target.value)}
              placeholder={idType === 'aadhaar' ? 'e.g. 4512 8890 1234' : 'e.g. CG-BH-2026-4812'}
              className="w-full min-h-[52px] px-3.5 rounded-[4px] bg-[#FFFBEB] border border-[#E5E0D5] font-mono text-sm font-semibold text-[#111827] tabular-nums focus:outline-none focus:border-[#111827] focus:bg-[#FFFFFF]"
            />
          </div>

          {error ? (
            <div
              role="alert"
              className="bg-[#FFFBEB] border border-[#B91C1C] text-[#B91C1C] text-xs font-medium rounded-[4px] px-3 py-2.5"
            >
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            className="w-full min-h-[52px] px-4 rounded-[3px] bg-[#FACC15] hover:bg-[#EAB308] text-[#111827] border border-[#111827] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-[#111827] focus:ring-offset-2"
          >
            <span>Continue to Step 2</span>
            <ArrowRightIcon className="w-4 h-4" />
          </button>
        </form>
      ) : null}

      {effectiveStep === 2 ? (
        <form
          onSubmit={handleStep2Verify}
          className="bg-[#FFFFFF] rounded-[3px] border border-[#E5E0D5] p-5 space-y-4"
          noValidate
        >
          <div className="bg-[#FFFBEB] border border-[#E5E0D5] rounded-[4px] p-3.5 space-y-1">
            <span className="section-label block text-[10px]">
              STEP 2 &middot; CONFIRM MASKED ID PREVIEW
            </span>
            <p className="text-sm font-semibold text-[#111827]">{agentName.trim()}</p>
            <p className="font-mono text-xs font-semibold text-[#111827] tabular-nums">
              {previewMaskedId} &middot; {mandiName(mandi, language, t)} Mandi
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="demo-otp-input"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#111827]"
              >
                <KeyIcon className="w-3.5 h-3.5 text-[#111827]" />
                <span>{t('verify.demoOtp')}</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setOtpInput('1234')
                  setError('')
                }}
                className="font-mono text-[11px] font-semibold text-[#111827] hover:underline cursor-pointer"
              >
                Auto-fill 1234
              </button>
            </div>
            <input
              id="demo-otp-input"
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
              placeholder="1234"
              className="w-full min-h-[52px] px-3.5 rounded-[4px] bg-[#FFFBEB] border border-[#E5E0D5] font-mono text-lg font-bold tracking-[0.25em] text-center text-[#111827] tabular-nums focus:outline-none focus:border-[#111827] focus:bg-[#FFFFFF]"
            />
            <p className="text-[11px] text-[#57534E] mt-1.5 text-center">
              {t('verify.demoOtpNote', { code: '1234' })}
            </p>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[#111827] cursor-pointer">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded-[4px] border-[#E5E0D5] accent-[#111827]"
            />
            <span>
              {t('verify.consent')}
            </span>
          </label>

          {error ? (
            <div
              role="alert"
              className="bg-[#FFFBEB] border border-[#B91C1C] text-[#B91C1C] text-xs font-medium rounded-[4px] px-3 py-2.5"
            >
              {error}
            </div>
          ) : null}

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                setError('')
                setStep(1)
              }}
              className="min-h-[52px] px-2 sm:px-3 rounded-[3px] border border-[#E5E0D5] bg-[#FFFFFF] hover:bg-[#FFFBEB] text-[#111827] text-[13px] font-semibold flex items-center justify-center gap-1 text-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
            >
              <ArrowLeftIcon className="w-3.5 h-3.5" />
              <span>{t('verify.backShort')}</span>
            </button>
            <button
              type="submit"
              className="col-span-2 min-h-[52px] px-4 rounded-[3px] bg-[#FACC15] hover:bg-[#EAB308] text-[#111827] border border-[#111827] text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
            >
              <CheckIcon className="w-4 h-4" />
              <span>{t('verify.issueBadge')}</span>
            </button>
          </div>
        </form>
      ) : null}

      {effectiveStep === 3 && agentProfile?.isVerified ? (
        <div className="space-y-4">
          <div className="bg-[#FFFFFF] rounded-[3px] border border-[#E5E0D5] p-5 space-y-4">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E5E0D5]">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-[4px] bg-[#111827] text-[#FACC15] flex items-center justify-center shrink-0">
                  <ShieldCheckIcon className="w-6 h-6" />
                </div>
                <div>
                  <span className="section-label block text-[#15803D]">
                    {t('verify.verifiedAgent')}
                  </span>
                  <h3 className="font-serif text-xl font-bold text-[#111827] mt-0.5">
                    {agentProfile.agentName}
                  </h3>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-[3px] border border-[#111827] text-[#111827] font-mono text-[10px] font-semibold uppercase tracking-wider shrink-0">
                {t('verify.demoBadge')}
              </span>
            </div>

            <div className="bg-[#FFFBEB] border border-[#E5E0D5] rounded-[4px] p-3.5 space-y-1.5">
              <span className="section-label block text-[10px]">
                {t('verify.maskedId')}
              </span>
              <p className="font-mono text-sm font-bold tracking-wide text-[#111827] tabular-nums">
                {agentProfile.maskedId}
              </p>
              <div className="flex items-center justify-between text-[11px] text-[#57534E] pt-2 border-t border-[#E5E0D5] font-mono">
                <span>{t('verify.primaryMandi')}: {mandiName(agentProfile.mandi, language, t)}</span>
                <span><Ltr>{agentProfile.verifiedAt}</Ltr></span>
              </div>
            </div>

            <p className="text-xs text-[#57534E] leading-relaxed">
{t('verify.successBody')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onGoPost}
              className="min-h-[52px] px-4 rounded-[3px] bg-[#FACC15] hover:bg-[#EAB308] text-[#111827] border border-[#111827] text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
            >
              <span>{t('verify.postBhav')}</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleResetVerification}
              className="min-h-[52px] px-4 rounded-[3px] bg-[#FFFFFF] border border-[#E5E0D5] hover:bg-[#FFFBEB] text-[#111827] text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
            >
              <RotateCcwIcon className="w-3.5 h-3.5" />
              <span>{t('verify.resetId')}</span>
            </button>
          </div>
        </div>
      ) : null}
    </section>
  )
}
