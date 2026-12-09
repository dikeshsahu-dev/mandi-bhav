import {
  localizeVegetableList,
  mandiName,
  matchesVegetableSearch,
  normalizeName,
} from './localizedNames'

export function filterAgents(agents = [], searchQuery = '', selectedMandi = 'All') {
  const query = String(searchQuery || '').trim().toLowerCase()
  return agents.filter((agent) => {
    if (selectedMandi !== 'All' && agent.mandi !== selectedMandi) return false
    if (!query) return true
    const specializationMatches = String(agent.specialization || '')
      .split(',')
      .some((part) => matchesVegetableSearch(part.trim(), query))
    if (specializationMatches) return true
    return [
      agent.name,
      agent.place,
      mandiName(agent.place, 'hi'),
      agent.mandi,
      mandiName(agent.mandi, 'hi'),
      agent.specialization,
      localizeVegetableList(agent.specialization, 'en'),
      localizeVegetableList(agent.specialization, 'hi'),
    ]
      .filter(Boolean)
      .some((value) => normalizeName(value).includes(normalizeName(query)))
  })
}
