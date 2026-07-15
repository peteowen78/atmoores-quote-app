import { useEffect, useState } from 'react'
import { PRICE_BOOK, gbp } from '../data.js'

const BRANCHES = ['CEF Northwich', 'Edmundson Winsford', 'YESSS Warrington']

const AVAILABILITY = [
  { label: 'In stock', tone: 'ok' },
  { label: 'In stock', tone: 'ok' },
  { label: 'Low stock', tone: 'warn' },
  { label: '2–3 days', tone: 'wait' },
]

// Deterministic pseudo-random per item so the demo behaves the same every run.
function hash(str) {
  let h = 0
  for (const c of str) h = (h * 31 + c.charCodeAt(0)) & 0xffff
  return h
}

export default function TradeCentre({ lines, onClose }) {
  const [branch, setBranch] = useState(BRANCHES[0])
  const [stage, setStage] = useState('list') // list | sending | quoted

  const supplies = lines
    .map((l) => {
      const book = PRICE_BOOK.find((p) => p.id === l.id)
      return book && book.materials > 0 ? { ...l, materials: book.materials } : null
    })
    .filter(Boolean)

  useEffect(() => {
    if (stage !== 'sending') return
    const t = setTimeout(() => setStage('quoted'), 1400)
    return () => clearTimeout(t)
  }, [stage])

  const quoted = supplies.map((s) => {
    const h = hash(s.id + branch)
    const price = Math.max(1.5, s.materials * (0.82 + (h % 22) / 100))
    return { ...s, fixed: Math.round(price * 100) / 100, avail: AVAILABILITY[h % AVAILABILITY.length] }
  })

  const total = quoted.reduce((sum, s) => sum + s.fixed * s.qty, 0)
  const heldUntil = new Date(Date.now() + 30 * 86400000).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
  })

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <h2 className="section-title">Supplies — trade centre</h2>

        {supplies.length === 0 ? (
          <div className="empty-note">No materials on this quote yet — labour-only items don’t need supplies.</div>
        ) : (
          <>
            {stage === 'list' && (
              <>
                <p className="sheet-intro">
                  Send this materials list to your trade counter for fixed prices and availability.
                </p>
                <div className="chip-row">
                  {BRANCHES.map((b) => (
                    <button key={b} className={`chip ${branch === b ? 'active' : ''}`} onClick={() => setBranch(b)}>
                      {b}
                    </button>
                  ))}
                </div>
                <div className="supply-list">
                  {supplies.map((s) => (
                    <div key={s.id} className="supply-line">
                      <span className="sl-name">{s.name}</span>
                      <span className="sl-qty">×{s.qty}</span>
                    </div>
                  ))}
                </div>
                <button className="primary-btn" onClick={() => setStage('sending')}>
                  Send list to {branch.split(' ')[0]}
                </button>
              </>
            )}

            {stage === 'sending' && (
              <div className="sending">
                <div className="spinner" />
                <p>Sending list to {branch}…</p>
              </div>
            )}

            {stage === 'quoted' && (
              <>
                <div className="tc-reply-head">
                  <span className="tc-branch">{branch}</span>
                  <span className="tc-ref">Ref TC-4821 · prices held until {heldUntil}</span>
                </div>
                <div className="supply-list">
                  {quoted.map((s) => (
                    <div key={s.id} className="supply-line quoted">
                      <div className="sl-info">
                        <span className="sl-name">{s.name}</span>
                        <span className={`avail avail-${s.avail.tone}`}>{s.avail.label}</span>
                      </div>
                      <div className="sl-price">
                        <span>{gbp(s.fixed)} <em>each</em></span>
                        <strong>{gbp(s.fixed * s.qty)}</strong>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="tc-total">
                  <span>Materials total (ex VAT)</span>
                  <strong>{gbp(total)}</strong>
                </div>
                <button className="primary-btn" onClick={onClose}>
                  Done
                </button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
