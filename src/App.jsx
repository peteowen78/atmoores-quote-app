import { useEffect, useState } from 'react'
import { SEED_QUOTES } from './data.js'
import Logo from './components/Logo.jsx'
import Pipeline from './components/Pipeline.jsx'
import Builder from './components/Builder.jsx'
import JobReport from './components/JobReport.jsx'
import QuoteDoc from './components/QuoteDoc.jsx'
import Safety from './components/Safety.jsx'

const TABS = [
  { key: 'pipeline', label: 'Quotes' },
  { key: 'builder', label: 'New Quote' },
  { key: 'report', label: 'Report' },
  { key: 'safety', label: 'Safety' },
]

const TabIcon = ({ tab }) => {
  const stroke = 'currentColor'
  if (tab === 'pipeline')
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round">
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <line x1="8" y1="8" x2="16" y2="8" />
        <line x1="8" y1="12" x2="16" y2="12" />
        <line x1="8" y1="16" x2="13" y2="16" />
      </svg>
    )
  if (tab === 'builder')
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round">
        <circle cx="12" cy="12" r="9" />
        <line x1="12" y1="8" x2="12" y2="16" />
        <line x1="8" y1="12" x2="16" y2="12" />
      </svg>
    )
  if (tab === 'report')
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round">
        <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
        <circle cx="12" cy="13" r="3.2" />
      </svg>
    )
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  )
}

export default function App() {
  const [quotes, setQuotes] = useState(() => {
    try {
      const saved = localStorage.getItem('atm-quotes')
      if (!saved) return SEED_QUOTES
      // Backfill fields added since the data was first saved (e.g. email).
      return JSON.parse(saved).map((q) => {
        const seed = SEED_QUOTES.find((s) => s.id === q.id)
        return seed ? { ...seed, ...q } : q
      })
    } catch {
      return SEED_QUOTES
    }
  })
  const [tab, setTab] = useState('pipeline')
  const [openQuoteId, setOpenQuoteId] = useState(null)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    localStorage.setItem('atm-quotes', JSON.stringify(quotes))
  }, [quotes])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(t)
  }, [toast])

  const updateQuote = (id, patch) =>
    setQuotes((qs) => qs.map((q) => (q.id === id ? { ...q, ...patch } : q)))

  const addQuote = (quote) => {
    setQuotes((qs) => [quote, ...qs])
    setTab('pipeline')
    setToast(`${quote.id} saved as draft`)
  }

  const openQuote = quotes.find((q) => q.id === openQuoteId)

  return (
    <div className="phone">
      <header className="app-header">
        <Logo height={30} />
      </header>

      <main className="app-body">
        {tab === 'pipeline' && (
          <Pipeline
            quotes={quotes}
            onOpen={setOpenQuoteId}
            onReset={() => {
              setQuotes(SEED_QUOTES)
              setToast('Demo data reset')
            }}
          />
        )}
        {tab === 'builder' && <Builder onSave={addQuote} nextNumber={1045 + quotes.length - 4} />}
        {tab === 'report' && <JobReport quotes={quotes} onSaved={(msg) => setToast(msg)} />}
        {tab === 'safety' && <Safety quotes={quotes} onToast={setToast} />}
      </main>

      <nav className="tab-bar">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`tab ${tab === t.key ? 'active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            <TabIcon tab={t.key} />
            <span>{t.label}</span>
          </button>
        ))}
      </nav>

      {openQuote && (
        <QuoteDoc
          quote={openQuote}
          onClose={() => setOpenQuoteId(null)}
          onAccept={() => {
            updateQuote(openQuote.id, {
              status: 'Accepted',
              acceptedDate: new Date().toISOString().slice(0, 10),
            })
            setToast(`${openQuote.id} accepted — nice one!`)
          }}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
