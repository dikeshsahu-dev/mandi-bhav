import { useEffect, useRef } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { CloseIcon } from './Icons'
import LogoMark from './LogoMark'

const BODIES = {
  privacy: {
    en: [
      'DigiMandi does not collect or send your personal data to any server. There is no account and no sign-up.',
      'Your choices, such as language, role, favourite vegetables, price alerts, posted prices and mandi requests, are saved only in this browser on your own device (local storage). Clearing your browser data removes them.',
      'If you write to us through the Contact Us or Feedback email link, only what you choose to write in that email reaches us. Please do not send passwords or identity documents by email.',
      'Links to government websites in the footer open those websites, which follow their own privacy policies.',
    ],
    hi: [
      'DigiMandi aapki niji jaankari kisi server par nahi bhejta. Yahan koi account ya sign-up nahi hai.',
      'Aapki pasand, jaise bhasha, bhoomika, pasandida sabziyan, bhav alert, dale gaye bhav aur mandi anurodh, sirf isi browser me aapke apne device par save hote hain. Browser data saaf karne par ye hat jate hain.',
      'Contact Us ya Feedback email se likhne par sirf wahi jaankari hum tak pahunchegi jo aap email me likhenge. Kripya email par password ya pehchan ke kagaz na bhejein.',
      'Footer me diye sarkari website ke link unhi website ko kholte hain, jinki apni privacy policy hoti hai.',
    ],
  },
  terms: {
    en: [
      'DigiMandi is a demonstration application made for PromptWars x Rungta University. Prices shown are demo data, not live mandi rates.',
      'Use the prices only as an indication. Before selling, always confirm the fresh rate with the concerned mandi agent.',
      'Agent names and phone numbers shown are sample data for demonstration. Do not treat them as real contacts.',
      'Government website links are given for information only. DigiMandi is not a government website and is not affiliated with any government body.',
    ],
    hi: [
      'DigiMandi PromptWars x Rungta University ke liye banaya gaya ek pradarshan (demo) application hai. Dikhaye gaye bhav demo data hain, asli mandi bhav nahi.',
      'Bhav ko sirf ek sanket samjhein. Bechne se pehle sambandhit mandi agent se taaza bhav ki pushti avashya karein.',
      'Dikhaye gaye agent ke naam aur phone number pradarshan ke liye namuna data hain. Inhe asli sampark na samjhein.',
      'Sarkari website ke link sirf jaankari ke liye diye gaye hain. DigiMandi koi sarkari website nahi hai aur kisi sarkari sanstha se judi nahi hai.',
    ],
  },
  accessibility: {
    en: [
      'DigiMandi aims to be usable by everyone: text size can be increased, a high contrast toggle is available, and the app works in 14 languages.',
      'Buttons and links are large enough to tap, pages can be used with a keyboard, and the voice agent helps farmers who cannot read.',
      'If any part of the app is hard to use, please tell us through the Feedback link in the footer.',
    ],
    hi: [
      'DigiMandi ka lakshya hai ki har koi ise aasani se chala sake: aksharon ka aakar badhaya ja sakta hai, zyada contrast ka toggle hai, aur app 14 bhashaon me chalta hai.',
      'Button aur link dabane ke liye bade hain, keyboard se bhi chalta hai, aur jo kisaan padh nahi sakte unke liye awaaz wala sahayak hai.',
      'Agar app ka koi hissa chalane me kathin lage, to footer ke Feedback link se humein batayein.',
    ],
  },
  disclaimer: {
    en: [
      'Mandi prices change every moment. Prices shown here are demo data recorded for demonstration and may differ from the actual rate at the mandi.',
      'DigiMandi does not guarantee any price, profit or sale. The final decision to sell, and its result, remain with the farmer.',
      'Always verify the fresh price with the concerned agent before travelling to the mandi or selling your produce.',
    ],
    hi: [
      'Mandi bhav har pal badalte rehte hain. Yahan dikhaye gaye bhav pradarshan ke liye rakhe gaye demo data hain aur mandi ke asal bhav se alag ho sakte hain.',
      'DigiMandi kisi bhav, munafe ya bikri ki guarantee nahi deta. Bechne ka antim nirnay aur uska parinaam kisaan ka apna hota hai.',
      'Mandi jaane ya upaj bechne se pehle sambandhit agent se taaza bhav ki pushti avashya kar lein.',
    ],
  },
}

export default function PolicyModal({ policy, onClose }) {
  const { t, language } = useLanguage()
  const closeRef = useRef(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const body = BODIES[policy]?.[language === 'hi' || language === 'cg' ? 'hi' : 'en'] || []

  return (
    <div
      className="fixed inset-0 z-40 bg-[#147CBD]/60 p-2 sm:p-6 overflow-y-auto overscroll-contain"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={t(`policy.${policy}`)}
        className="w-[min(96vw,64rem)] mx-auto bg-[#FFFFFF] border border-[#DDDDDD] rounded-lg overflow-hidden"
      >
        <div className="flex items-start justify-between gap-3 px-5 py-4 bg-[#147CBD] text-white">
          <div className="flex items-start gap-3 min-w-0">
            <span className="shrink-0 rounded-[12px] ring-1 ring-white/30">
              <LogoMark className="w-10 h-10 block" />
            </span>
            <div>
              <h2 className="font-serif text-2xl font-bold leading-tight">{t(`policy.${policy}`)}</h2>
              <p className="text-xs text-white mt-1 font-medium">
                {t('brand.name')} — {t('brand.tagline')}
              </p>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t('policy.close')}
            className="inline-flex items-center justify-center w-11 h-11 shrink-0 border border-white/40 rounded-lg cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>
        <div className="px-5 py-4 flex flex-col gap-3 text-[15px] leading-relaxed text-[#1D2939]">
          {body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>
    </div>
  )
}
