// Compact wordmark for dark headers. The customer document uses the real
// logo JPG; this SVG version reads at small sizes on navy.
export default function Logo({ height = 26 }) {
  return (
    <svg viewBox="0 0 236 44" height={height} aria-label="AT Moores Electrical Contractors">
      {/* AT stack */}
      <text x="0" y="20" fill="#E52229" fontFamily="'Barlow Condensed', sans-serif" fontWeight="700" fontSize="17">A</text>
      <text x="0.5" y="36" fill="#E52229" fontFamily="'Barlow Condensed', sans-serif" fontWeight="700" fontSize="17">T</text>
      {/* M block */}
      <rect x="12" y="4" width="30" height="32" fill="#E52229" />
      <text x="27" y="30" textAnchor="middle" fill="#fff" fontFamily="'Barlow Condensed', sans-serif" fontWeight="700" fontSize="26">M</text>
      {/* power-button O */}
      <g stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round">
        <path d="M 52 9.5 A 12.5 12.5 0 1 0 68 9.5" />
        <line x1="60" y1="2" x2="60" y2="14" />
      </g>
      <text x="77" y="31" fill="#fff" fontFamily="'Barlow Condensed', sans-serif" fontWeight="700" fontSize="34" letterSpacing="1">ORES</text>
      <line x1="12" y1="41" x2="146" y2="41" stroke="#E52229" strokeWidth="2" />
      <text x="154" y="31" fill="#8FA3C4" fontFamily="'Barlow Condensed', sans-serif" fontWeight="600" fontSize="15" letterSpacing="1.5">QUOTES</text>
    </svg>
  )
}
