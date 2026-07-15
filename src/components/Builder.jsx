import { useMemo, useState } from 'react'
import { PRICE_BOOK, CATEGORIES, unitPrice, gbp, gbp0, LABOUR_RATE } from '../data.js'
import TradeCentre from './TradeCentre.jsx'
import VoiceFill from './VoiceFill.jsx'
import { parseVoiceCommand } from '../voice.js'

export default function Builder({ onSave, nextNumber }) {
  const [customer, setCustomer] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [search, setSearch] = useState('')
  const [cat, setCat] = useState(CATEGORIES[0])
  const [lines, setLines] = useState([]) // { id, name, qty, price }
  const [adjust, setAdjust] = useState(0) // percentage: negative = discount
  const [showTrade, setShowTrade] = useState(false)

  const searching = search.trim().length > 0
  const visible = useMemo(() => {
    if (searching) {
      const q = search.trim().toLowerCase()
      return PRICE_BOOK.filter((p) => p.name.toLowerCase().includes(q))
    }
    return PRICE_BOOK.filter((p) => p.cat === cat)
  }, [search, cat, searching])

  const addItem = (item) =>
    setLines((ls) => {
      const found = ls.find((l) => l.id === item.id)
      if (found) return ls.map((l) => (l.id === item.id ? { ...l, qty: l.qty + 1 } : l))
      return [...ls, { id: item.id, name: item.name, qty: 1, price: unitPrice(item) }]
    })

  const changeQty = (id, delta) =>
    setLines((ls) =>
      ls
        .map((l) => (l.id === id ? { ...l, qty: l.qty + delta } : l))
        .filter((l) => l.qty > 0),
    )

  const applyVoice = (text) => {
    const p = parseVoiceCommand(text)
    if (p.customer) setCustomer(p.customer)
    if (p.address) setAddress(p.address)
    if (p.adjust != null) setAdjust(Math.max(-50, Math.min(50, p.adjust)))
    if (p.items.length) {
      setLines((ls) => {
        let next = [...ls]
        for (const { id, qty } of p.items) {
          const item = PRICE_BOOK.find((b) => b.id === id)
          const found = next.find((l) => l.id === id)
          if (found) next = next.map((l) => (l.id === id ? { ...l, qty: l.qty + qty } : l))
          else next.push({ id, name: item.name, qty, price: unitPrice(item) })
        }
        return next
      })
    }
  }

  const raw = lines.reduce((s, l) => s + l.price * l.qty, 0)
  const adjAmount = (raw * adjust) / 100
  const net = raw + adjAmount
  const canSave = customer.trim() && address.trim() && lines.length > 0

  const save = () => {
    onSave({
      id: `Q-${nextNumber}`,
      customer: customer.trim(),
      email: email.trim(),
      address: address.trim(),
      jobTitle: jobTitle.trim() || 'Electrical works',
      status: 'Draft',
      date: new Date().toISOString().slice(0, 10),
      items: lines,
      adjust,
    })
    setCustomer('')
    setEmail('')
    setAddress('')
    setJobTitle('')
    setLines([])
    setAdjust(0)
    setSearch('')
  }

  return (
    <div className="builder">
      <h2 className="section-title">New quote</h2>

      <VoiceFill onResult={applyVoice} />

      <div className="field-group">
        <input
          className="field"
          placeholder="Customer name"
          value={customer}
          onChange={(e) => setCustomer(e.target.value)}
        />
        <input
          className="field"
          type="email"
          placeholder="Customer email (for quotes & reports)"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="field"
          placeholder="Job address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
        <input
          className="field"
          placeholder="Job title (e.g. Kitchen rewire)"
          value={jobTitle}
          onChange={(e) => setJobTitle(e.target.value)}
        />
      </div>

      <h2 className="section-title">
        Price book <span className="section-note">labour at £{LABOUR_RATE}/hr</span>
      </h2>

      <input
        className="field field-search"
        type="search"
        placeholder="Search all items…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {!searching && (
        <div className="chip-row">
          {CATEGORIES.map((c) => (
            <button key={c} className={`chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>
              {c}
            </button>
          ))}
        </div>
      )}

      <div className="book-list">
        {visible.map((item) => {
          const inQuote = lines.find((l) => l.id === item.id)
          return (
            <button key={item.id} className="book-item" onClick={() => addItem(item)}>
              <div className="bi-info">
                <span className="bi-name">{item.name}</span>
                <span className="bi-detail">
                  {item.labour} min labour · {gbp0(item.materials)} materials
                </span>
              </div>
              <div className="bi-right">
                <span className="bi-price">{gbp0(unitPrice(item))}</span>
                <span className={`bi-add ${inQuote ? 'in' : ''}`}>{inQuote ? `×${inQuote.qty}` : '+'}</span>
              </div>
            </button>
          )
        })}
        {visible.length === 0 && <div className="empty-note">No items match “{search}”.</div>}
      </div>

      {lines.length > 0 && (
        <div className="basket">
          <h2 className="section-title">This quote</h2>
          {lines.map((l) => (
            <div key={l.id} className="basket-line">
              <span className="bl-name">{l.name}</span>
              <div className="bl-qty">
                <button onClick={() => changeQty(l.id, -1)}>−</button>
                <span>{l.qty}</span>
                <button onClick={() => changeQty(l.id, 1)}>+</button>
              </div>
              <span className="bl-total">{gbp(l.price * l.qty)}</span>
            </div>
          ))}
          <div className="adjust-row">
            <span>Discount / uplift</span>
            <div className="bl-qty">
              <button onClick={() => setAdjust((a) => Math.max(-50, a - 5))}>−</button>
              <span className={`adjust-value ${adjust < 0 ? 'neg' : adjust > 0 ? 'pos' : ''}`}>
                {adjust > 0 ? '+' : ''}{adjust}%
              </span>
              <button onClick={() => setAdjust((a) => Math.min(50, a + 5))}>+</button>
            </div>
          </div>
          <div className="basket-totals">
            <div><span>Subtotal</span><span>{gbp(raw)}</span></div>
            {adjust !== 0 && (
              <div className={adjust < 0 ? 'bt-discount' : ''}>
                <span>{adjust < 0 ? `Discount ${-adjust}%` : `Uplift +${adjust}%`}</span>
                <span>{gbp(adjAmount)}</span>
              </div>
            )}
            <div><span>VAT 20%</span><span>{gbp(net * 0.2)}</span></div>
            <div className="bt-grand"><span>Total</span><span>{gbp(net * 1.2)}</span></div>
          </div>
          <button className="secondary-btn" onClick={() => setShowTrade(true)}>
            Check supplies &amp; availability
          </button>
        </div>
      )}

      <button className="primary-btn" disabled={!canSave} onClick={save}>
        Save quote {lines.length > 0 && `· ${gbp0(net * 1.2)}`}
      </button>
      {!canSave && (
        <p className="hint">Add a customer name, address and at least one item to save.</p>
      )}

      {showTrade && <TradeCentre lines={lines} onClose={() => setShowTrade(false)} />}
    </div>
  )
}
