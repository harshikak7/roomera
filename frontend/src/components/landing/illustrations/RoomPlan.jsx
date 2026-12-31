function Slippers({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`} className="fill-roomera-white stroke-muted" strokeWidth="3">
      <rect width="15" height="34" rx="7.5" />
      <rect x="20" y="4" width="15" height="34" rx="7.5" />
    </g>
  )
}

// A twin hostel room seen from above: two of everything, one shared floor.
export default function RoomPlan({ className = '' }) {
  return (
    <svg
      viewBox="0 0 640 540"
      role="img"
      aria-label="Illustration: floor plan of a shared hostel room, with two beds, two study desks, a shared shelf under the window and a cat asleep on the rug."
      className={className}
    >
      {/* Walls, floor, window */}
      <rect width="640" height="540" rx="12" className="fill-charcoal" />
      <rect x="18" y="18" width="604" height="504" className="fill-sand" />
      <path d="M18 102H622M18 186H622M18 270H622M18 354H622M18 438H622" strokeWidth="3" className="stroke-sand-deep" />
      <rect x="226" y="0" width="188" height="18" className="fill-[var(--lp-sky)]" />
      <path d="M226 9H414M320 0V18" strokeWidth="3" className="stroke-charcoal" />

      {/* Door */}
      <rect x="274" y="522" width="92" height="18" className="fill-cream" />
      <path d="M274 430A92 92 0 0 1 366 522" fill="none" strokeWidth="3" strokeDasharray="7 7" className="stroke-muted" />
      <path d="M274 522V430" strokeWidth="8" className="stroke-charcoal" />

      {/* Shared rug, shelf and cat */}
      <rect x="216" y="206" width="208" height="186" rx="26" className="fill-marigold" />
      <rect x="230" y="220" width="180" height="158" rx="16" fill="none" strokeWidth="4" className="stroke-marigold-shadow" />
      <circle cx="322" cy="300" r="38" className="fill-charcoal" />
      <circle cx="296" cy="282" r="21" className="fill-charcoal" />
      <path d="M279 276L280 256L295 264ZM296 263L312 256L312 276Z" className="fill-charcoal" />
      <path d="M352 318C344 350 306 350 288 326" fill="none" strokeWidth="13" strokeLinecap="round" className="stroke-charcoal" />
      <path d="M284 282Q288 286 292 282M299 282Q303 286 307 282" fill="none" strokeWidth="2.5" strokeLinecap="round" className="stroke-marigold" />
      <rect x="236" y="30" width="168" height="40" rx="5" className="fill-marigold-shadow" />
      <g className="fill-roomera-success">
        <ellipse cx="262" cy="38" rx="8" ry="15" /><ellipse cx="262" cy="62" rx="8" ry="15" />
        <ellipse cx="250" cy="50" rx="15" ry="8" /><ellipse cx="274" cy="50" rx="15" ry="8" />
      </g>
      <circle cx="262" cy="50" r="7" className="fill-[var(--lp-sage)]" />
      <circle cx="326" cy="50" r="13" className="fill-roomera-white" />
      <circle cx="326" cy="50" r="5" className="fill-muted" />
      <rect x="354" y="38" width="38" height="24" rx="3" className="fill-roomera-error" />

      {/* Left desk: laptop, notebook, mug */}
      <rect x="82" y="116" width="58" height="40" rx="15" className="fill-muted" />
      <rect x="32" y="32" width="160" height="82" rx="6" className="fill-roomera-white" />
      <rect x="82" y="42" width="60" height="28" rx="3" className="fill-charcoal" />
      <rect x="78" y="70" width="68" height="34" rx="4" className="fill-muted" />
      <path d="M86 80H138M86 89H138" strokeWidth="4" className="stroke-roomera-border" />
      <circle cx="52" cy="54" r="11" className="fill-roomera-error" />
      <circle cx="52" cy="54" r="6" className="fill-charcoal" />
      <rect x="156" y="52" width="26" height="42" rx="2" className="fill-marigold" />

      {/* Right desk: open book, lamp, pencils */}
      <rect x="500" y="116" width="58" height="40" rx="15" className="fill-muted" />
      <rect x="448" y="32" width="160" height="82" rx="6" className="fill-roomera-white" />
      <path d="M494 54H529V98H494ZM531 54H566V98H531Z" className="fill-[var(--lp-sky)]" />
      <path d="M501 65H522M501 75H522M501 85H516M538 65H559M538 75H552" strokeWidth="3" className="stroke-muted" />
      <circle cx="586" cy="54" r="14" className="fill-marigold" />
      <circle cx="586" cy="54" r="6" className="fill-roomera-white" />
      <path d="M464 48V88M474 52V92" strokeWidth="5" strokeLinecap="round" className="stroke-roomera-success" />

      {/* Beds */}
      <rect x="32" y="212" width="142" height="246" rx="10" className="fill-roomera-white" />
      <rect x="50" y="226" width="106" height="48" rx="15" className="fill-[var(--lp-sky)]" />
      <path d="M32 294H174V448Q174 458 164 458H42Q32 458 32 448Z" className="fill-roomera-success" />
      <rect x="32" y="294" width="142" height="24" className="fill-[var(--lp-sage)]" />
      <rect x="466" y="212" width="142" height="246" rx="10" className="fill-roomera-white" />
      <rect x="484" y="226" width="106" height="48" rx="15" className="fill-sand-deep" />
      <path d="M466 294H608V448Q608 458 598 458H476Q466 458 466 448Z" className="fill-roomera-error" />
      <rect x="466" y="294" width="142" height="24" className="fill-cream" />
      {/* Headphones left on a bed */}
      <path d="M514 392A24 24 0 0 1 562 392" fill="none" strokeWidth="6" className="stroke-charcoal" />
      <rect x="507" y="386" width="14" height="24" rx="6" className="fill-charcoal" />
      <rect x="555" y="386" width="14" height="24" rx="6" className="fill-charcoal" />

      <Slippers x={184} y={414} />
      <Slippers x={420} y={414} />

      {/* Wardrobes */}
      <rect x="32" y="474" width="142" height="40" rx="4" className="fill-marigold-shadow" />
      <rect x="466" y="474" width="142" height="40" rx="4" className="fill-marigold-shadow" />
      <path d="M103 474V514M537 474V514" strokeWidth="3" className="stroke-charcoal" />
    </svg>
  )
}
