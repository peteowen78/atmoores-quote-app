import { useEffect, useRef, useState } from 'react'

// Finger / stylus / mouse signature capture on a canvas.
export default function SignaturePad({ customerName, onConfirm }) {
  const canvasRef = useRef(null)
  const drawing = useRef(false)
  const [hasInk, setHasInk] = useState(false)
  const [name, setName] = useState(customerName)

  useEffect(() => setName(customerName), [customerName])

  useEffect(() => {
    const canvas = canvasRef.current
    const dpr = window.devicePixelRatio || 1
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    const ctx = canvas.getContext('2d')
    ctx.scale(dpr, dpr)
    ctx.lineWidth = 2.2
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#1b3a6b'
  }, [])

  const pos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect()
    return [e.clientX - rect.left, e.clientY - rect.top]
  }

  const start = (e) => {
    e.preventDefault()
    drawing.current = true
    canvasRef.current.setPointerCapture(e.pointerId)
    const ctx = canvasRef.current.getContext('2d')
    const [x, y] = pos(e)
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + 0.1, y + 0.1)
    ctx.stroke()
    setHasInk(true)
  }

  const move = (e) => {
    if (!drawing.current) return
    const ctx = canvasRef.current.getContext('2d')
    const [x, y] = pos(e)
    ctx.lineTo(x, y)
    ctx.stroke()
  }

  const end = () => {
    drawing.current = false
  }

  const clear = () => {
    const canvas = canvasRef.current
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height)
    setHasInk(false)
  }

  return (
    <div className="sig-card">
      <p className="sig-prompt">
        Please sign below to confirm you are happy with the completed work.
      </p>
      <canvas
        ref={canvasRef}
        className="sig-canvas"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
      />
      <input
        className="field"
        placeholder="Signed by"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <div className="sig-actions">
        <button className="ghost-btn" onClick={clear} disabled={!hasInk}>
          Clear
        </button>
        <button
          className="confirm-btn"
          disabled={!hasInk || !name.trim()}
          onClick={() =>
            onConfirm({
              image: canvasRef.current.toDataURL('image/png'),
              name: name.trim(),
              time: new Date().toISOString(),
            })
          }
        >
          Confirm signature
        </button>
      </div>
    </div>
  )
}
