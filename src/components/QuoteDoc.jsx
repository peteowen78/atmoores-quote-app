import { quoteTotals, gbp } from '../data.js'

export default function QuoteDoc({ quote, onClose, onAccept }) {
  const { raw, adjust, adjAmount, net, vat, gross } = quoteTotals(quote)
  const accepted = quote.status === 'Accepted'
  const validUntil = new Date(new Date(quote.date).getTime() + 30 * 86400000)

  return (
    <div className="doc-overlay">
      <div className="doc-toolbar">
        <button className="doc-back" onClick={onClose}>
          ‹ Back to quotes
        </button>
        <span className="doc-toolbar-hint">Customer view</span>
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
                <th>Description</th>
                <th className="num">Qty</th>
                <th className="num">Unit</th>
                <th className="num">Total</th>
              </tr>
            </thead>
            <tbody>
              {quote.items.map((l, i) => (
                <tr key={i}>
                  <td>{l.name}</td>
                  <td className="num">{l.qty}</td>
                  <td className="num">{gbp(l.price)}</td>
                  <td className="num">{gbp(l.price * l.qty)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="3">Subtotal (ex VAT)</td>
                <td className="num">{gbp(raw)}</td>
              </tr>
              {adjust !== 0 && (
                <tr className={adjust < 0 ? 'doc-discount' : ''}>
                  <td colSpan="3">
                    {adjust < 0 ? `Discount (${-adjust}%)` : `Price adjustment (+${adjust}%)`}
                  </td>
                  <td className="num">{gbp(adjAmount)}</td>
                </tr>
              )}
              <tr>
                <td colSpan="3">VAT @ 20%</td>
                <td className="num">{gbp(vat)}</td>
              </tr>
              <tr className="doc-grand">
                <td colSpan="3">Total</td>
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
