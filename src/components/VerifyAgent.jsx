import { useState } from 'react'
import { MANDIS } from '../data/seedData'
import { useLanguage } from '../i18n/LanguageContext'
import { maskGovId } from '../utils/format'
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

export default function VerifyAgent({
  agentProfile,
  onSaveVerifiedAgent,
  onClearVerifiedAgent,
  onGoPost,
}) {
  const { t } = useLanguage()
  const [step, setStep] = useState(agentProfile?.isVerified ? 3 : 1)
  const [agentName, setAgentName] = useState(agentProfile?.agentName || '')
  const [mandi, setMandi] = useState(agentProfile?.mandi || MANDIS[0])
  const [idType, setIdType] = useState(agentProfile?.idType || 'aadhaar')
  const [govIdInput, setGovIdInput] = useState('')
  const [otpInput, setOtpInput] = useState('')
  const [consent, setConsent] = useState(true)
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
      setError('Please enter your full name (minimum 2 characters).')
      return
    }
    if (idType === 'aadhaar') {
      const digits = govIdInput.replace(/\D/g, '')
      if (digits.length !== 12) {
        setError('Please enter a 12-digit demo Aadhaar number (e.g. 4512 8890 1234).')
        return
      }
    } else {
      const compact = govIdInput.replace(/\s+/g, '')
      if (compact.length < 6) {
        setError('Please enter a Mandi License number (at least 6 characters, e.g. CG-BH-2026-4812).')
        return
      }
    }
    setError('')
    setStep(2)
  }

  const handleStep2Verify = (e) => {
    e.preventDefault()
    if (otpInput.trim() !== '1234') {
      setError('Enter the 4-digit demo OTP code "1234" shown below.')
      return
    }
    if (!consent) {
      setError('Please confirm the demo verification checkbox.')
      return
    }
    setError('')
    const profile = {
      isVerified: true,
      agentName: agentName.trim(),
      mandi,
      idType,
      maskedId: previewMaskedId,
      verifiedAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    }
    onSaveVerifiedAgent(profile)
    setStep(3)
  }

  const handleResetVerification = () => {
    onClearVerifiedAgent()
    setAgentName('')
    setGovIdInput('')
    setOtpInput('')
    setError('')
    setStep(1)
  }

  return (
    <section aria-label="Agent Verification flow" className="max-w-2xl mx-auto space-y-4">
      <div className="bg-[#FFFFFF] border border-[#E4E7EC] rounded-[6px] p-5">
        <span className="section-label block">MANDI AGENT VERIFY · एजेंट सत्यापन</span>
        <h2 className="font-serif text-2xl font-bold tracking-[-0.02em] text-[#0B3D2E] mt-1">
          {t('verify.heading')}
        </h2>
        <p className="text-xs text-[#475467] mt-1">{t('verify.sub')}</p>
      </div>

      <div className="bg-[#FFF1E6] border border-[#E8590C] rounded-[6px] px-4 py-3 text-xs text-[#101828]">
        <strong className="font-mono uppercase tracking-wider text-[11px] mr-1.5">DEMO FLOW:</strong>
        Offline simulated check. Only a masked ID string is stored in your browser&apos;s local storage.
      </div>

      <div className="bg-[#FFFFFF] rounded-[6px] border border-[#E4E7EC] p-3">
        <div className="grid grid-cols-3 gap-2">
          {STEPS.map((s) => {
            const completed = effectiveStep > s.id || (effectiveStep === 3 && s.id === 3)
            const current = effectiveStep === s.id
            return (
              <div
                key={s.id}
                className={`rounded-[4px] px-3 py-2 border text-center transition-colors ${
                  completed
                    ? 'bg-[#0B3D2E] text-white border-[#0B3D2E]'
                    : current
                      ? 'bg-[#F7F8F7] text-[#0B3D2E] border-[#0B3D2E]'
                      : 'bg-[#F7F8F7] text-[#475467] border-[#E4E7EC]'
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
          className="bg-[#FFFFFF] rounded-[6px] border border-[#E4E7EC] p-5 space-y-4"
          noValidate
        >
          <div>
            <label
              htmlFor="verify-agent-name"
              className="block text-xs font-semibold text-[#101828] mb-1.5"
            >
              Agent Full Name &middot; पूरा नाम
            </label>
            <input
              id="verify-agent-name"
              type="text"
              value={agentName}
              onChange={(e) => setAgentName(e.target.value)}
              placeholder="e.g. Rajesh Verma"
              className="w-full min-h-[48px] px-3.5 rounded-[4px] bg-[#F7F8F7] border border-[#E4E7EC] text-sm font-medium text-[#101828] focus:outline-none focus:border-[#0B3D2E] focus:bg-[#FFFFFF]"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#101828] mb-1.5">
              Primary Mandi &middot; मुख्य मंडी
            </span>
            <div className="grid grid-cols-3 gap-2">
              {MANDIS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMandi(m)}
                  className={`min-h-[48px] rounded-[4px] text-xs font-semibold border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C] ${
                    mandi === m
                      ? 'bg-[#0B3D2E] text-white border-[#0B3D2E]'
                      : 'bg-[#F7F8F7] text-[#101828] border-[#E4E7EC] hover:border-[#0B3D2E]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#101828] mb-1.5">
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
                className={`min-h-[48px] px-3 rounded-[4px] text-xs font-semibold border flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C] ${
                  idType === 'aadhaar'
                    ? 'bg-[#0B3D2E] text-white border-[#0B3D2E]'
                    : 'bg-[#F7F8F7] text-[#101828] border-[#E4E7EC] hover:border-[#0B3D2E]'
                }`}
              >
                <IdCardIcon className="w-4 h-4" />
                <span>Aadhaar Card</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIdType('license')
                  setGovIdInput('')
                  setError('')
                }}
                className={`min-h-[48px] px-3 rounded-[4px] text-xs font-semibold border flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C] ${
                  idType === 'license'
                    ? 'bg-[#0B3D2E] text-white border-[#0B3D2E]'
                    : 'bg-[#F7F8F7] text-[#101828] border-[#E4E7EC] hover:border-[#0B3D2E]'
                }`}
              >
                <ShieldCheckIcon className="w-4 h-4" />
                <span>Mandi License</span>
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="gov-id-input" className="text-xs font-semibold text-[#101828]">
                {idType === 'aadhaar' ? 'Aadhaar Number (12 digits)' : 'Mandi License Number'}
              </label>
              <button
                type="button"
                onClick={handleFillDemoId}
                className="font-mono text-[11px] font-semibold text-[#0B3D2E] hover:underline cursor-pointer"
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
              className="w-full min-h-[48px] px-3.5 rounded-[4px] bg-[#F7F8F7] border border-[#E4E7EC] font-mono text-sm font-semibold text-[#101828] tabular-nums focus:outline-none focus:border-[#0B3D2E] focus:bg-[#FFFFFF]"
            />
          </div>

          {error ? (
            <div
              role="alert"
              className="bg-[#F7F8F7] border border-[#B91C1C] text-[#B91C1C] text-xs font-medium rounded-[4px] px-3 py-2.5"
            >
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            className="w-full min-h-[48px] px-4 rounded-[6px] bg-[#0B3D2E] hover:bg-[#083023] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-[#0B3D2E] focus:ring-offset-2"
          >
            <span>Continue to Step 2</span>
            <ArrowRightIcon className="w-4 h-4" />
          </button>
        </form>
      ) : null}

      {effectiveStep === 2 ? (
        <form
          onSubmit={handleStep2Verify}
          className="bg-[#FFFFFF] rounded-[6px] border border-[#E4E7EC] p-5 space-y-4"
          noValidate
        >
          <div className="bg-[#F7F8F7] border border-[#E4E7EC] rounded-[4px] p-3.5 space-y-1">
            <span className="section-label block text-[10px]">
              STEP 2 &middot; CONFIRM MASKED ID PREVIEW
            </span>
            <p className="text-sm font-semibold text-[#101828]">{agentName.trim()}</p>
            <p className="font-mono text-xs font-semibold text-[#0B3D2E] tabular-nums">
              {previewMaskedId} &middot; {mandi} Mandi
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="demo-otp-input"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#101828]"
              >
                <KeyIcon className="w-3.5 h-3.5 text-[#0B3D2E]" />
                <span>Enter Demo OTP</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setOtpInput('1234')
                  setError('')
                }}
                className="font-mono text-[11px] font-semibold text-[#0B3D2E] hover:underline cursor-pointer"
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
              className="w-full min-h-[48px] px-3.5 rounded-[4px] bg-[#F7F8F7] border border-[#E4E7EC] font-mono text-lg font-bold tracking-[0.25em] text-center text-[#0B3D2E] tabular-nums focus:outline-none focus:border-[#0B3D2E] focus:bg-[#FFFFFF]"
            />
            <p className="text-[11px] text-[#475467] mt-1.5 text-center">
              Demo OTP code: <strong className="font-mono text-[#0B3D2E]">1234</strong>
            </p>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[#101828] cursor-pointer">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded-[4px] border-[#E4E7EC] accent-[#0B3D2E]"
            />
            <span>
              I confirm this is a simulated offline demo verification to badge my Mandi Bhav posts.
            </span>
          </label>

          {error ? (
            <div
              role="alert"
              className="bg-[#F7F8F7] border border-[#B91C1C] text-[#B91C1C] text-xs font-medium rounded-[4px] px-3 py-2.5"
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
              className="min-h-[48px] px-3 rounded-[6px] border border-[#E4E7EC] bg-[#FFFFFF] hover:bg-[#F7F8F7] text-[#101828] text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C]"
            >
              <ArrowLeftIcon className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <button
              type="submit"
              className="col-span-2 min-h-[48px] px-4 rounded-[6px] bg-[#0B3D2E] hover:bg-[#083023] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C]"
            >
              <CheckIcon className="w-4 h-4" />
              <span>Verify &amp; Issue Badge</span>
            </button>
          </div>
        </form>
      ) : null}

      {effectiveStep === 3 && agentProfile?.isVerified ? (
        <div className="space-y-4">
          <div className="bg-[#FFFFFF] rounded-[6px] border border-[#E4E7EC] p-5 space-y-4">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E4E7EC]">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-[4px] bg-[#0B3D2E] text-white flex items-center justify-center shrink-0">
                  <ShieldCheckIcon className="w-6 h-6" />
                </div>
                <div>
                  <span className="section-label block text-[#15803D]">
                    VERIFIED MANDI AGENT
                  </span>
                  <h3 className="font-serif text-xl font-bold text-[#101828] mt-0.5">
                    {agentProfile.agentName}
                  </h3>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full border border-[#E8590C] text-[#E8590C] font-mono text-[10px] font-semibold uppercase tracking-wider shrink-0">
                DEMO BADGE
              </span>
            </div>

            <div className="bg-[#F7F8F7] border border-[#E4E7EC] rounded-[4px] p-3.5 space-y-1.5">
              <span className="section-label block text-[10px]">
                MASKED GOVERNMENT ID
              </span>
              <p className="font-mono text-sm font-bold tracking-wide text-[#0B3D2E] tabular-nums">
                {agentProfile.maskedId}
              </p>
              <div className="flex items-center justify-between text-[11px] text-[#475467] pt-2 border-t border-[#E4E7EC] font-mono">
                <span>Primary Mandi: {agentProfile.mandi}</span>
                <span>Verified: {agentProfile.verifiedAt}</span>
              </div>
            </div>

            <p className="text-xs text-[#475467] leading-relaxed">
              Your posts in <strong className="text-[#101828]">Bhav Daalo</strong> now automatically carry the verified credential badge across the live terminal and market board.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onGoPost}
              className="min-h-[48px] px-4 rounded-[6px] bg-[#0B3D2E] hover:bg-[#083023] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C]"
            >
              <span>Post in Bhav Daalo</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleResetVerification}
              className="min-h-[48px] px-4 rounded-[6px] bg-[#FFFFFF] border border-[#E4E7EC] hover:bg-[#F7F8F7] text-[#101828] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C]"
            >
              <RotateCcwIcon className="w-3.5 h-3.5" />
              <span>Switch / Reset ID</span>
            </button>
          </div>
        </div>
      ) : null}
    </section>
  )
}
