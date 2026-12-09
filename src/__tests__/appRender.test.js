import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import App from '../App'
import ErrorBoundary from '../components/ErrorBoundary'
import { LanguageProvider } from '../i18n/LanguageContext'

// Regression guard for the round-16 blank page: the footer used <Ltr>
// without importing it, so the app crashed for anyone with a saved role
// (fresh visitors only saw the entry screen). ESLint without the React
// plugin does not flag undefined JSX components, so render the real App.
function renderApp(seed) {
  const store = new Map(Object.entries(seed))
  globalThis.window = {
    localStorage: {
      getItem: (key) => (store.has(key) ? store.get(key) : null),
      setItem: (key, value) => store.set(key, String(value)),
      removeItem: (key) => store.delete(key),
    },
    addEventListener: () => {},
    removeEventListener: () => {},
    matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
    scrollTo: () => {},
  }
  try {
    return renderToString(
      createElement(
        ErrorBoundary,
        null,
        createElement(LanguageProvider, null, createElement(App)),
      ),
    )
  } finally {
    delete globalThis.window
  }
}

describe('App render smoke test', () => {
  it('renders the main shell for a saved farmer role in English', () => {
    const html = renderApp({
      mandi_bhav_role: 'farmer',
      mandi_bhav_lang: 'en',
      mandi_bhav_dark_mode: '1',
    })
    expect(html).toContain('DigiMandi')
    expect(html).toContain('Tomato')
    expect(html).toContain('Dark Mode')
    expect(html).toContain('aria-checked="true"')
    expect(html).not.toContain('High Contrast')
    expect(html).toContain('Search Mandi or Vegetable')
    expect(html).not.toContain('Voice Agent')
    expect(html).not.toContain('Tap to talk')
    expect(html).not.toContain('Tamatar')
    expect(html).not.toContain('कुछ गड़बड़ हो गई')
  })

  it('renders the main shell for a saved agent role in Hindi', () => {
    const html = renderApp({ mandi_bhav_role: 'agent', mandi_bhav_lang: 'hi' })
    expect(html).toContain('DigiMandi')
    expect(html).not.toContain('कुछ गड़बड़ हो गई')
  })

  it('renders the entry screen with no saved state', () => {
    const html = renderApp({})
    expect(html).toContain('DigiMandi')
    expect(html).toContain('डार्क मोड')
    expect(html).not.toContain('High Contrast')
    expect(html).not.toContain('कुछ गड़बड़ हो गई')
  })
})
