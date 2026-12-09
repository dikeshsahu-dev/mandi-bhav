import { useMemo, useState } from 'react'
import { AGENTS, phoneDigits } from '../data/agents'
import { useLanguage } from '../i18n/LanguageContext'
import { filterAgents } from '../utils/agentDirectory'
import {
  MapPinIcon,
  MessageCircleIcon,
  PhoneIcon,
  SearchIcon,
  ShieldCheckIcon,
} from './Icons'
import Ltr from './Ltr'
import MandiPicker from './MandiPicker'
import MissingMandiRequest from './MissingMandiRequest'
import { buildRegisteredMandiOptions } from '../utils/mandiOptions'
import { buildGoogleDirectionsUrl } from '../services/transport'
import { localizeVegetableList, mandiName } from '../utils/localizedNames'

const PLACE_TYPE_KEYS = {
  Gaon: 'directory.gaon',
  Kasba: 'directory.kasba',
  Shahar: 'directory.shahar',
}

export default function AgentDirectory({
  mandis,
  searchQuery,
  onSearchChange,
  selectedMandi,
  onSelectMandi,
  preferredPlace,
  customMandis = [],
  onAddMandi,
}) {
  const { t, language } = useLanguage()
  const [showMandiRequest, setShowMandiRequest] = useState(false)

  const filteredAgents = useMemo(
    () => filterAgents(AGENTS, searchQuery, selectedMandi),
    [searchQuery, selectedMandi],
  )

  return (
    <section aria-label={t('directory.heading')} className="space-y-4">
      <div className="bg-[#FFFFFF] rounded-lg border border-[#DDDDDD] p-4">
        <div className="pb-3 border-b border-[#DDDDDD]">
          <span className="section-label block">{t('tab.directory')}</span>
          <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#1A1A1A] mt-1">
            {t('directory.heading')}
          </h2>
          <p className="text-xs text-[#595959] mt-0.5">{t('directory.sub')}</p>
        </div>

        <div className="pt-3 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6 relative">
            <label htmlFor="directory-search" className="sr-only">{t('directory.searchLabel')}</label>
            <SearchIcon className="w-4 h-4 text-[#595959] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="directory-search"
              type="text"
              inputMode="search"
              role="searchbox"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t('directory.searchPlaceholder')}
              className="w-full min-h-[52px] pl-9 pr-3 rounded-full bg-[#EAF6FD] border border-[#DDDDDD] text-base sm:text-sm text-[#1A1A1A] placeholder:text-[#595959] focus:outline-none focus:border-[#147CBD] focus:bg-[#FFFFFF] transition-colors"
            />
          </div>

          <div className="md:col-span-6 tab-scroll scroll-affordance flex flex-nowrap md:flex-wrap items-center gap-2 overflow-x-auto md:overflow-visible md:justify-end pb-1 md:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0">
            <span className="shrink-0 text-[11px] font-mono uppercase tracking-wider text-[#595959] mr-1">
              {t('board.mandiFilter')}
            </span>
            {['All', ...(selectedMandi === 'All' ? [] : [selectedMandi])].map((mandi) => {
              const active = selectedMandi === mandi
              return (
                <button
                  key={mandi}
                  type="button"
                  onClick={() => onSelectMandi(mandi)}
                  aria-pressed={active}
                  className={`shrink-0 whitespace-nowrap min-h-[48px] px-3.5 rounded-full text-sm font-medium border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD] ${
                    active
                      ? 'bg-[#147CBD] text-white border-[#0B5F94]'
                      : 'bg-[#EAF6FD] text-[#1A1A1A] border-[#DDDDDD] hover:border-[#147CBD]'
                  }`}
                >
                  {mandi === 'All' ? t('directory.allMandis') : mandiName(mandi, language, t)}
                </button>
              )
            })}
          </div>
        </div>

        <div className="pt-3 mt-1 border-t border-[#DDDDDD] space-y-3">
          <MandiPicker
            idPrefix="directory-mandi"
            options={buildRegisteredMandiOptions({ customMandis })}
            value={selectedMandi === 'All' ? '' : selectedMandi}
            onSelect={(option) => {
              if (!mandis.some((m) => m.toLowerCase() === option.name.toLowerCase())) {
                onAddMandi?.({ name: option.name, place: option.district || '' })
              }
              onSelectMandi(option.name)
            }}
            onMissingMandi={() => setShowMandiRequest((value) => !value)}
          />
          {showMandiRequest ? (
            <MissingMandiRequest defaultRole="farmer" idPrefix="directory-mandi-request" />
          ) : null}
        </div>
      </div>

      <div
        role="note"
        className="bg-[#EAF6FD] border border-[#5B9CC4] rounded-lg px-4 py-3 text-xs text-[#1A1A1A]"
      >
        <strong className="font-mono uppercase tracking-wider text-[11px] mr-1.5">
          DEMO:
        </strong>
        {t('directory.demoNote')}
      </div>

      {filteredAgents.length === 0 ? (
        <div className="bg-[#FFFFFF] rounded-lg border border-[#DDDDDD] p-8 text-center space-y-3">
          <p className="text-sm font-medium text-[#1A1A1A]">{t('directory.noResults')}</p>
          <button
            type="button"
            onClick={() => {
              onSearchChange('')
              onSelectMandi('All')
            }}
            className="min-h-[48px] px-4 rounded-full bg-[#147CBD] hover:bg-[#0B5F94] text-white border border-[#5B9CC4] text-sm font-semibold cursor-pointer transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
          >
            {t('directory.clearFilters')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
          {filteredAgents.map((agent) => {
            const digits = phoneDigits(agent.phone)
            return (
              <article
                key={agent.id}
                className="bg-[#FFFFFF] rounded-lg border border-[#DDDDDD] p-4 flex flex-col justify-between transition duration-200 hover:border-[#147CBD]/40 hover:-translate-y-px"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-base font-bold tracking-[-0.015em] text-[#1A1A1A] leading-tight">
                      {agent.name}
                    </h3>
                    {agent.verified ? (
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[#15803D] bg-[#EAF6FD] border border-[#15803D]/30 px-1.5 py-0.5 rounded-full shrink-0">
                        <ShieldCheckIcon className="w-3 h-3" />
                        {t('directory.verified')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center font-mono text-[10px] font-medium text-[#595959] bg-[#EAF6FD] border border-[#DDDDDD] px-1.5 py-0.5 rounded-full shrink-0">
                        {t('directory.notVerified')}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#595959] mt-1.5 flex items-center gap-1.5 flex-wrap">
                    <MapPinIcon className="w-3.5 h-3.5 text-[#1A1A1A]" />
                    <span className="font-medium text-[#1A1A1A]">{mandiName(agent.place, language, t)}</span>
                    <span>({t(PLACE_TYPE_KEYS[agent.placeType])})</span>
                    <span aria-hidden="true">&middot;</span>
                    <span>
                      {mandiName(agent.mandi, language, t)} {t('board.mandiFilter').replace(':', '')}
                    </span>
                  </p>
                  <dl className="mt-3 space-y-1 text-xs">
                    <div className="flex gap-1.5">
                      <dt className="text-[#595959] shrink-0">
                        {t('directory.specialization')}:
                      </dt>
                      <dd className="font-medium text-[#1A1A1A]">{localizeVegetableList(agent.specialization, language)}</dd>
                    </div>
                    <div className="flex gap-1.5">
                      <dt className="text-[#595959] shrink-0">{t('directory.languages')}:</dt>
                      <dd className="font-medium text-[#1A1A1A]">
                        {agent.languages.join(', ')}
                      </dd>
                    </div>
                  </dl>
                  {agent.verified ? (
                    <p className="mt-3 font-mono text-base font-bold tracking-wide text-[#1A1A1A] tabular-nums">
                      <Ltr>{agent.phone}</Ltr>
                      <span className="ms-2 px-1.5 py-0.5 rounded-full bg-[#EAF6FD] text-[#1A1A1A] border border-[#5B9CC4]/40 font-semibold text-[10px] align-middle">
                        DEMO
                      </span>
                    </p>
                  ) : (
                    <p className="mt-3 text-sm font-medium text-[#595959] bg-[#EAF6FD] border border-[#DDDDDD] rounded-lg px-3 py-2.5">
                      {t('directory.numberAfterVerification')}
                    </p>
                  )}
                </div>

                {agent.verified ? (
                <div className="mt-4 pt-3 border-t border-[#DDDDDD] grid grid-cols-2 gap-2">
                  <a
                    href={`tel:+91${digits}`}
                    aria-label={`${t('directory.call')}: ${agent.name}, ${agent.phone}`}
                    className="min-h-[52px] px-3 rounded-full bg-[#147CBD] hover:bg-[#0B5F94] text-white border border-[#5B9CC4] text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
                  >
                    <PhoneIcon className="w-4 h-4" />
                    <span>{t('directory.call')}</span>
                  </a>
                  <a
                    href={`https://wa.me/91${digits}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`WhatsApp: ${agent.name}, ${agent.phone}`}
                    className="min-h-[52px] px-3 rounded-full border border-[#5B9CC4] bg-[#FFFFFF] hover:bg-[#EAF6FD] text-[#1A1A1A] text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
                  >
                    <MessageCircleIcon className="w-4 h-4" />
                    <span>{t('directory.whatsapp')}</span>
                  </a>
                </div>
                ) : null}
                <a
                  href={buildGoogleDirectionsUrl({
                    origin: preferredPlace || '',
                    mandi: agent.mandi,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${t('transport.directions')}: ${mandiName(agent.mandi, language, t)}`}
                  className="mt-3 min-h-[52px] px-3 rounded-full border border-[#DDDDDD] bg-[#FFFFFF] hover:bg-[#EAF6FD] text-[#1A1A1A] text-sm font-semibold flex flex-wrap items-center justify-center gap-1.5 text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
                >
                  <MapPinIcon className="w-4 h-4" />
                  <span>{t('transport.directions')}</span>
                  <span aria-hidden="true">&middot;</span>
                  <span>{mandiName(agent.mandi, language, t)}</span>
                </a>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
