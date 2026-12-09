export const FARMER_TABS = ['board', 'compare', 'analysis', 'directory', 'terminal']
export const VISITOR_TABS = ['board', 'compare']
export const AGENT_TABS = ['post', 'verify']

export function tabsForRole(role) {
  if (role === 'agent') return AGENT_TABS
  if (role === 'visitor') return VISITOR_TABS
  return FARMER_TABS
}
