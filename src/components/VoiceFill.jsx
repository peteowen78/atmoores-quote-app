import { useRef, useState } from 'react'

const MicIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0" />
    <line x1="12" y1="18" x2="12" y2="21" />
  </svg>
)

// Speak (or type) one request and fill the whole quote form from it.
export default function VoiceFill({ onResult }) {
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [showTyped, setShowTyped] = useState(false)
  const [typed, setTyped] = useState('')
  const recRef = useRef(null)

  const stop = () => {
    recRef.current?.stop()
    setListening(false)
  }

  const start = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) {
      setShowTyped(true)
      return
    }
    const rec = new SR()
    rec.lang = 'en-GB'
    rec.interimResults = true
    rec.onresult = (e) => {
      const text = Array.from(e.results).map((r) => r[0].transcript).join(' ')
      setTranscript(text)
      if (e.results[e.results.length - 1].isFinal) {
        onResult(text)
        stop()
      }
    }
    rec.onerror = () => {
      setListening(false)
      setShowTyped(true)
    }
    rec.onend = () => setListening(false)
    recRef.current = rec
    setTranscript('')
    setListening(true)
    rec.start()
  }

  const submitTyped = () => {
    if (!typed.trim()) return
    onResult(typed)
    setTyped('')
    setShowTyped(false)
  }

  return (
    <div className="voice-block">
      <div className="voice-row">
        <button
          className={`voice-btn ${listening ? 'listening' : ''}`}
          onClick={listening ? stop : start}
        >
          <MicIcon />
          {listening ? 'Listening… tap to stop' : 'Fill by voice'}
        </button>
        <button className="voice-alt" onClick={() => setShowTyped((s) => !s)}>
          or type it
        </button>
      </div>

      {listening && (
        <p className="voice-transcript">{transcript || 'e.g. “Quote for Helen Price at 5 Chapel Lane Weaverham, fit six downlights and two USB sockets, ten percent discount”'}</p>
      )}

      {showTyped && (
        <div className="voice-typed">
          <input
            className="field"
            placeholder="Quote for Helen Price at 5 Chapel Lane, six downlights, 10% discount"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitTyped()}
          />
          <button className="voice-go" onClick={submitTyped}>Go</button>
        </div>
      )}
    </div>
  )
}
