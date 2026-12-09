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
      <div className="min-h-screen bg-[#FFFBEB] text-[#111827] flex items-center justify-center px-4 py-10">
        <div className="max-w-md w-full bg-[#FFFFFF] border border-[#E5E0D5] rounded-[3px] p-6 text-center">
          <p className="font-serif text-2xl font-bold text-[#111827]">DigiMandi</p>
          <h1 className="mt-3 text-lg font-bold">कुछ गड़बड़ हो गई</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
            पेज खुलने में दिक्कत आई। कृपया पेज फिर से लोड कीजिए। अगर फिर भी न खुले, तो
            सहेजा हुआ डेटा साफ़ करके कोशिश कीजिए।
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
            Something went wrong while opening the page. Please reload. If it still
            does not open, clear the saved data and try again.
          </p>
          <div className="mt-5 flex flex-col gap-2">
            <button
              type="button"
              onClick={this.handleReload}
              className="min-h-[52px] px-5 rounded-[3px] bg-[#FACC15] hover:bg-[#EAB308] text-[#111827] border border-[#111827] text-sm font-semibold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
            >
              फिर से लोड कीजिए · Reload
            </button>
            <button
              type="button"
              onClick={this.handleReset}
              className="min-h-[52px] px-5 rounded-[3px] border border-[#111827] text-[#111827] text-sm font-semibold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
            >
              सहेजा डेटा साफ़ कीजिए · Clear Saved Data
            </button>
          </div>
        </div>
      </div>
    )
  }
}
