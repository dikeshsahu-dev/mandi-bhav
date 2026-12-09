import { Component } from 'react'

// Last line of defence: if anything crashes while rendering, show a
// recoverable message with reload / reset options instead of a blank page.
// Text is static Hindi + English so it works even if i18n itself failed.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    // Keep the crash visible in the console for debugging; the user only
    // sees the friendly recovery screen below.
    console.error('DigiMandi render error:', error)
  }

  handleReload = () => {
    window.location.reload()
  }

  handleReset = () => {
    try {
      const keys = []
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const key = window.localStorage.key(i)
        if (key && key.startsWith('mandi_bhav_')) keys.push(key)
      }
      keys.forEach((key) => window.localStorage.removeItem(key))
    } catch {
      // Storage blocked; reload alone may still recover.
    }
    window.location.reload()
  }

  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <div className="theme-page min-h-screen bg-[#EAF6FD] text-[#1A1A1A] flex items-center justify-center px-4 py-10">
        <div className="max-w-md w-full bg-[#FFFFFF] border border-[#DDDDDD] rounded-lg p-6 text-center">
          <p className="font-serif text-2xl font-bold text-[#1A1A1A]">DigiMandi</p>
          <h1 className="mt-3 text-lg font-bold">कुछ गड़बड़ हो गई</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#595959]">
            पेज खुलने में दिक्कत आई। कृपया पेज फिर से लोड कीजिए। अगर फिर भी न खुले, तो
            सहेजा हुआ डेटा साफ़ करके कोशिश कीजिए।
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[#595959]">
            Something went wrong while opening the page. Please reload. If it still
            does not open, clear the saved data and try again.
          </p>
          <div className="mt-5 flex flex-col gap-2">
            <button
              type="button"
              onClick={this.handleReload}
              className="min-h-[52px] px-5 rounded-full bg-[#147CBD] hover:bg-[#0B5F94] text-white border border-[#5B9CC4] text-sm font-semibold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
            >
              फिर से लोड कीजिए · Reload
            </button>
            <button
              type="button"
              onClick={this.handleReset}
              className="min-h-[52px] px-5 rounded-full border border-[#5B9CC4] text-[#1A1A1A] text-sm font-semibold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147CBD]"
            >
              सहेजा डेटा साफ़ कीजिए · Clear Saved Data
            </button>
          </div>
        </div>
      </div>
    )
  }
}
