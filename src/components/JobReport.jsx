import { useRef, useState } from 'react'
import SignaturePad from './SignaturePad.jsx'

export default function JobReport({ quotes, onSaved }) {
  const jobs = quotes.filter((q) => q.status === 'Accepted')
  const [jobId, setJobId] = useState(jobs[0]?.id || '')
  const [photos, setPhotos] = useState([]) // { url, name }
  const [notes, setNotes] = useState('')
  const [signature, setSignature] = useState(null) // { image, name, time }
  const [sendState, setSendState] = useState('idle') // idle | sending | sent
  const fileRef = useRef(null)

  const job = jobs.find((j) => j.id === jobId)
  const hasContent = photos.length > 0 || notes.trim().length > 0

  const addFiles = (fileList) => {
    const next = Array.from(fileList).map((f) => ({
      url: URL.createObjectURL(f),
      name: f.name,
    }))
    setPhotos((p) => [...p, ...next])
    setSendState('idle')
  }

  const removePhoto = (url) => {
    URL.revokeObjectURL(url)
    setPhotos((p) => p.filter((ph) => ph.url !== url))
  }

  const save = () => {
    setSendState('sending')
    setTimeout(() => {
      setSendState('sent')
      onSaved(`Report sent to ${job?.customer || 'customer'}`)
    }, 1400)
  }

  if (jobs.length === 0) {
    return (
      <div className="report">
        <h2 className="section-title">Job finished report</h2>
        <div className="empty-note">
          No accepted jobs yet. When a customer accepts a quote it will appear here, ready for
          completion photos.
        </div>
      </div>
    )
  }

  return (
    <div className="report">
      <h2 className="section-title">Job finished report</h2>

      <label className="field-label" htmlFor="job-select">Job</label>
      <select
        id="job-select"
        className="field"
        value={jobId}
        onChange={(e) => { setJobId(e.target.value); setSendState('idle'); setSignature(null) }}
      >
        {jobs.map((j) => (
          <option key={j.id} value={j.id}>
            {j.id} — {j.customer}, {j.jobTitle}
          </option>
        ))}
      </select>
      {job && <p className="report-address">{job.address}</p>}

      <h2 className="section-title">Photos of completed work</h2>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        multiple
        hidden
        onChange={(e) => { addFiles(e.target.files); e.target.value = '' }}
      />

      <div className="photo-grid">
        {photos.map((p) => (
          <div key={p.url} className="photo-cell">
            <img src={p.url} alt={p.name} />
            <button className="photo-remove" onClick={() => removePhoto(p.url)} aria-label={`Remove ${p.name}`}>
              ×
            </button>
          </div>
        ))}
        <button className="photo-add" onClick={() => fileRef.current?.click()}>
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
            <circle cx="12" cy="13" r="3.2" />
          </svg>
          <span>Take photo</span>
        </button>
      </div>

      <label className="field-label" htmlFor="report-notes">Notes for the customer</label>
      <textarea
        id="report-notes"
        className="field field-area"
        rows="4"
        placeholder="e.g. All circuits tested and certified. Old consumer unit removed from site."
        value={notes}
        onChange={(e) => { setNotes(e.target.value); setSendState('idle') }}
      />

      {hasContent && (
        <>
          <h2 className="section-title">Customer sign-off</h2>
          {signature ? (
            <div className="sig-done">
              <img src={signature.image} alt={`Signature of ${signature.name}`} />
              <div className="sig-done-meta">
                <strong>✓ Signed by {signature.name}</strong>
                <span>
                  {new Date(signature.time).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                  {' at '}
                  {new Date(signature.time).toLocaleTimeString('en-GB', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
          ) : (
            <SignaturePad
              customerName={job?.customer || ''}
              onConfirm={(sig) => { setSignature(sig); setSendState('idle') }}
            />
          )}
        </>
      )}

      {sendState === 'sent' ? (
        <div className="sent-panel">
          <strong>✓ Report saved</strong>
          <span>
            Copy emailed to {job?.email || 'the customer'}
            {signature && ' with their signed confirmation'}
          </span>
        </div>
      ) : (
        <button
          className="primary-btn"
          disabled={!hasContent || sendState === 'sending'}
          onClick={save}
        >
          {sendState === 'sending'
            ? 'Sending to customer…'
            : signature
              ? 'Save signed report'
              : 'Save job report'}
        </button>
      )}
      {!hasContent && (
        <p className="hint">Add at least one photo or a note, then ask the customer to sign.</p>
      )}
      {hasContent && sendState === 'idle' && (
        <p className="hint">Saving automatically emails a copy to the customer.</p>
      )}
    </div>
  )
}
