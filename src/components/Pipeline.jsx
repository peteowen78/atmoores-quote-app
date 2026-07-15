import { quoteTotals, gbp0, STATUS_META } from '../data.js'

export default function Pipeline({ quotes, onOpen, onReset }) {
  const now = new Date()
  const thisMonth = (d) => {
    if (!d) return false
    const dt = new Date(d)
    return dt.getMonth() === now.getMonth() && dt.getFullYear() === now.getFullYear()
  }

  const won = quotes
    .filter((q) => q.status === 'Accepted' && thisMonth(q.acceptedDate || q.date))
    .reduce((s, q) => s + quoteTotals(q).gross, 0)

  const awaiting = quotes
    .filter((q) => q.status === 'Sent' || q.status === 'Viewed')
    .reduce((s, q) => s + quoteTotals(q).gross, 0)

  return (
    <div className="pipeline">
      <div className="stat-row">
        <div className="stat stat-won">
          <span className="stat-label">Won this month</span>
          <span className="stat-value">{gbp0(won)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Awaiting reply</span>
          <span className="stat-value">{gbp0(awaiting)}</span>
        </div>
      </div>

      <h2 className="section-title">Pipeline</h2>

      <div className="quote-list">
        {quotes.map((q) => {
          const meta = STATUS_META[q.status] || STATUS_META.Draft
          const { gross } = quoteTotals(q)
          return (
            <button
              key={q.id}
              className="quote-card"
              style={{ '--stripe': meta.color }}
              onClick={() => onOpen(q.id)}
            >
              <div className="qc-main">
                <div className="qc-top">
                  <span className="qc-customer">{q.customer}</span>
                  <span className="qc-total">{gbp0(gross)}</span>
                </div>
                <div className="qc-job">{q.jobTitle}</div>
                <div className="qc-bottom">
                  <span className="qc-ref">
                    {q.id} · {new Date(q.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                  </span>
                  <span className="qc-status" style={{ color: meta.color }}>
                    {meta.label}
                  </span>
                </div>
              </div>
            </button>
          )
        })}
      </div>

      <button className="reset-link" onClick={onReset}>
        Reset demo data
      </button>
    </div>
  )
}
