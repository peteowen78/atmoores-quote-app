import { useEffect, useState } from 'react'

const DURATIONS = [
  { label: '1 hr', mins: 60 },
  { label: '2 hrs', mins: 120 },
  { label: '4 hrs', mins: 240 },
  { label: '30 sec demo', mins: 0.5 },
]

const load = (key, fallback) => {
  try {
    const v = localStorage.getItem(key)
    return v ? JSON.parse(v) : fallback
  } catch {
    return fallback
  }
}

const fmtClock = (ts) =>
  new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

export default function Safety({ quotes, onToast }) {
  const [contact, setContact] = useState(() =>
    load('atm-safety-contact', { name: 'Karen Moore', phone: '07700 900123' }),
  )
  const [shift, setShift] = useState(() => load('atm-safety-shift', null))
  const [jobId, setJobId] = useState(quotes[0]?.id || '')
  const [durationMins, setDurationMins] = useState(120)
  const [now, setNow] = useState(Date.now())
  const [sosOpen, setSosOpen] = useState(false)
  const [sosSentAt, setSosSentAt] = useState(null)

  useEffect(() => {
    localStorage.setItem('atm-safety-contact', JSON.stringify(contact))
  }, [contact])

  useEffect(() => {
    localStorage.setItem('atm-safety-shift', JSON.stringify(shift))
  }, [shift])

  useEffect(() => {
    if (!shift && !sosSentAt) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [shift, sosSentAt])

  const job = quotes.find((q) => q.id === jobId)

  const start = () => {
    const q = quotes.find((x) => x.id === jobId)
    setShift({
      jobLabel: q ? `${q.customer} — ${q.jobTitle}` : 'Site visit',
      address: q?.address || '',
      startedAt: Date.now(),
      dueAt: Date.now() + durationMins * 60000,
      durationMins,
    })
    onToast('Lone-working shift started')
  }

  const checkIn = () => {
    setShift((s) => ({ ...s, dueAt: Date.now() + s.durationMins * 60000 }))
    onToast(`Checked in — next check-in in ${shift.durationMins < 1 ? '30 sec' : `${shift.durationMins} min`}`)
  }

  const endShift = () => {
    setShift(null)
    onToast('Shift ended — contact notified you are off site')
  }

  const overdue = shift && now > shift.dueAt
  const remaining = shift ? Math.max(0, Math.round((shift.dueAt - now) / 1000)) : 0
  const mm = String(Math.floor(remaining / 60)).padStart(2, '0')
  const ss = String(remaining % 60).padStart(2, '0')

  if (sosSentAt) {
    return (
      <div className="sos-screen">
        <div className="sos-badge">SOS</div>
        <h2>SOS sent at {fmtClock(sosSentAt)}</h2>
        <p>
          {contact.name} ({contact.phone}) has been sent your GPS location
          {shift?.address ? ` and the job address — ${shift.address}` : ''}.
        </p>
        <p className="sos-999">If you are in immediate danger, call 999.</p>
        <button
          className="sos-standdown"
          onClick={() => {
            setSosSentAt(null)
            onToast('SOS stood down — contact notified')
          }}
        >
          I&rsquo;m safe — stand down
        </button>
      </div>
    )
  }

  return (
    <div className="safety">
      <h2 className="section-title">Lone working</h2>
      <p className="safety-intro">
        Working on site alone? Start a shift and the app will expect a regular
        check-in — miss one and your emergency contact is alerted with your
        location.
      </p>

      {!shift ? (
        <>
          <label className="field-label" htmlFor="safety-job">Job / site</label>
          <select
            id="safety-job"
            className="field"
            value={jobId}
            onChange={(e) => setJobId(e.target.value)}
          >
            {quotes.map((q) => (
              <option key={q.id} value={q.id}>
                {q.customer} — {q.jobTitle}
              </option>
            ))}
          </select>
          {job && <p className="report-address">{job.address}</p>}

          <label className="field-label">Check-in every</label>
          <div className="chip-row">
            {DURATIONS.map((d) => (
              <button
                key={d.label}
                className={`chip ${durationMins === d.mins ? 'active' : ''}`}
                onClick={() => setDurationMins(d.mins)}
              >
                {d.label}
              </button>
            ))}
          </div>

          <button className="primary-btn" onClick={start}>
            Start lone-working shift
          </button>
        </>
      ) : (
        <div className={`shift-card ${overdue ? 'overdue' : ''}`}>
          <span className="shift-status">
            {overdue ? 'Check-in overdue' : 'On site'}
          </span>
          <span className="shift-job">{shift.jobLabel}</span>
          {shift.address && <span className="shift-address">{shift.address}</span>}

          {overdue ? (
            <p className="shift-alerted">
              No check-in received. {contact.name} ({contact.phone}) has been
              alerted with your last location and the job address.
            </p>
          ) : (
            <>
              <span className="shift-countdown">{mm}:{ss}</span>
              <span className="shift-due">
                next check-in by {fmtClock(shift.dueAt)} · on site since {fmtClock(shift.startedAt)}
              </span>
            </>
          )}

          <div className="shift-actions">
            <button className="confirm-btn" onClick={checkIn}>
              {overdue ? 'I’m OK — cancel alert' : 'I’m OK — check in'}
            </button>
            <button className="ghost-btn" onClick={endShift}>
              End shift
            </button>
          </div>
        </div>
      )}

      <h2 className="section-title">Emergency contact</h2>
      <div className="field-group">
        <input
          className="field"
          placeholder="Contact name"
          value={contact.name}
          onChange={(e) => setContact((c) => ({ ...c, name: e.target.value }))}
        />
        <input
          className="field"
          type="tel"
          placeholder="Mobile number"
          value={contact.phone}
          onChange={(e) => setContact((c) => ({ ...c, phone: e.target.value }))}
        />
      </div>

      <button className="sos-btn" onClick={() => setSosOpen(true)}>
        SOS
      </button>
      <p className="hint">Sends your location to {contact.name || 'your contact'} immediately.</p>

      {sosOpen && (
        <div className="sheet-backdrop" onClick={() => setSosOpen(false)}>
          <div className="sheet sos-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <h2 className="section-title">Send SOS?</h2>
            <p className="sheet-intro">
              This sends your GPS location{shift?.address ? `, the job address` : ''} and
              an urgent alert to {contact.name} ({contact.phone}).
            </p>
            <button
              className="sos-confirm"
              onClick={() => {
                setSosOpen(false)
                setSosSentAt(Date.now())
              }}
            >
              Send SOS now
            </button>
            <button className="ghost-btn sos-cancel" onClick={() => setSosOpen(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
