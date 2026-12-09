export function filterAgents(agents = [], searchQuery = '', selectedMandi = 'All') {
  const query = String(searchQuery || '').trim().toLowerCase()
  return agents.filter((agent) => {
    if (selectedMandi !== 'All' && agent.mandi !== selectedMandi) return false
    if (!query) return true
    return [agent.name, agent.place, agent.mandi, agent.specialization]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(query))
  })
}
