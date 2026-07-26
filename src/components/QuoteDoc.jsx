import { useState } from 'react'
import { gbp } from '../data.js'

const round2 = (n) => Math.round(n * 100) / 100

export default function QuoteDoc({ quote, onClose, onAccept }) {
  // Customers normally get a scope of works and one total — per-item prices
  // are shown only if the electrician switches them on.
  const [itemised, setItemised] = useState(false)
  // Any discount/uplift is baked into the unit prices shown to the customer —
  // the adjustment itself is internal and never appears on the document.
  const factor = 1 + (quote.adjust || 0) / 100
  const docLines = quote.items.map((l) => {
    const unit = round2(l.price * factor)
    return { ...l, unit, total: round2(unit * l.qty) }
  })
  const net = docLines.reduce((s, l) => s + l.total, 0)
  const vat = round2(net * 0.2)
  const gross = net + vat
  const accepted = quote.status === 'Accepted'
  const validUntil = new Date(new Date(quote.date).getTime() + 30 * 86400000)

  return (
    <div className="doc-overlay">
      <div className="doc-toolbar">
        <button className="doc-back" onClick={onClose}>
          ‹ Back to quotes
        </button>
        <button className="doc-toggle" onClick={() => setItemised((i) => !i)}>
          {itemised ? 'Hide item prices' : 'Show item prices'}
        </button>
      </div>

      <div className="doc-scroll">
        <article className="doc">
          <header className="doc-head">
            <img className="doc-logo" src={`${import.meta.env.BASE_URL}atmoores-logo.jpg`} alt="AT Moores Electrical Contractors" />
            <div className="doc-keyline" />
            <div className="doc-firm">
              <span>NICEIC Approved Contractor · Part P Registered</span>
              <span>Northwich, Cheshire · 01606 781005 · quotes@atmoores.co.uk</span>
            </div>
          </header>

          <div className="doc-meta">
            <div className="doc-meta-block">
              <span className="doc-meta-label">Quotation for</span>
              <strong>{quote.customer}</strong>
              <span>{quote.address}</span>
            </div>
            <div className="doc-meta-block doc-meta-right">
              <span className="doc-meta-label">Quote {quote.id}</span>
              <span>Issued {new Date(quote.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
              <span>Valid until {validUntil.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            </div>
          </div>

          <h1 className="doc-jobtitle">{quote.jobTitle}</h1>

          <table className="doc-table">
            <thead>
              <tr>
                <th>{itemised ? 'Description' : 'Scope of works'}</th>
                <th className="num">Qty</th>
                {itemised && <th className="num">Unit</th>}
                {itemised && <th className="num">Total</th>}
              </tr>
            </thead>
            <tbody>
              {docLines.map((l, i) => (
                <tr key={i}>
                  <td>{l.name}</td>
                  <td className="num">{l.qty}</td>
                  {itemised && <td className="num">{gbp(l.unit)}</td>}
                  {itemised && <td className="num">{gbp(l.total)}</td>}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={itemised ? 3 : 1}>Subtotal (ex VAT)</td>
                <td className="num">{gbp(net)}</td>
              </tr>
              <tr>
                <td colSpan={itemised ? 3 : 1}>VAT @ 20%</td>
                <td className="num">{gbp(vat)}</td>
              </tr>
              <tr className="doc-grand">
                <td colSpan={itemised ? 3 : 1}>Total — parts &amp; labour</td>
                <td className="num">{gbp(gross)}</td>
              </tr>
            </tfoot>
          </table>

          {accepted ? (
            <div className="doc-accepted">
              ✓ Quote accepted
              {quote.acceptedDate &&
                ` on ${new Date(quote.acceptedDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`}
            </div>
          ) : (
            <button className="doc-accept" onClick={onAccept}>
              Accept this quote
            </button>
          )}

          <section className="doc-terms">
            <h3>Terms</h3>
            <p>
              All work is carried out to BS 7671:2018+A2:2022 (IET Wiring Regulations, 18th Edition) and
              notified under Part P of the Building Regulations where applicable. An electrical
              installation certificate or minor works certificate is issued on completion.
            </p>
            <p>
              This quotation is valid for 30 days from the date of issue. Payment is due within 7 days of
              completion. Any variations discovered on site will be agreed in writing before additional
              work begins.
            </p>
          </section>

          <footer className="doc-foot">
            AT Moores Electrical Contractors Ltd · Registered in England &amp; Wales
          </footer>
        </article>
      </div>
    </div>
  )
}
