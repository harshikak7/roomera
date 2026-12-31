export default function RoomKey({ className = '' }) {
  return (
    <svg viewBox="0 0 320 300" aria-hidden="true" className={className}>
      <circle cx="120" cy="92" r="58" fill="none" strokeWidth="9" className="stroke-muted" />
      {/* Key */}
      <g transform="rotate(-24 150 150)">
        <circle cx="158" cy="150" r="36" fill="none" strokeWidth="22" className="stroke-cream" />
        <path d="M158 192V290M158 252H188M158 282H180" strokeWidth="20" strokeLinecap="round" className="stroke-cream" />
      </g>
      {/* Tag, cut with the logo's doorway */}
      <g transform="rotate(16 90 170)">
        <path d="M44 142L82 114L120 142V244Q120 254 110 254H54Q44 254 44 244Z" className="fill-marigold" />
        <circle cx="82" cy="138" r="8" className="fill-charcoal" />
        <path d="M62 236V198A20 20 0 0 1 102 198V236Z" className="fill-charcoal" />
        <circle cx="94" cy="214" r="3.5" className="fill-marigold" />
      </g>
    </svg>
  )
}
