// Three rooms on the same hostel floor. Widths differ, heights match, so the
// scenes line up when their columns use the same proportions (5 : 4 : 6).

export function LostAndFoundScene() {
  return (
    <svg viewBox="0 0 500 380" aria-hidden="true" className="block h-auto w-full">
      <rect width="500" height="380" className="fill-roomera-white" />
      <rect y="344" width="500" height="36" className="fill-sand-deep" />
      <rect x="44" y="40" width="412" height="304" rx="6" className="fill-marigold-shadow" />
      <g className="fill-cream">
        <rect x="58" y="54" width="120" height="132" /><rect x="190" y="54" width="120" height="132" /><rect x="322" y="54" width="120" height="132" />
        <rect x="58" y="198" width="120" height="132" /><rect x="190" y="198" width="120" height="132" /><rect x="322" y="198" width="120" height="132" />
      </g>
      {/* Umbrella */}
      <path d="M118 76V160Q118 172 107 172Q97 172 97 162" fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-charcoal" />
      <path d="M72 124A46 46 0 0 1 164 124Q152 114 141 124Q129 114 118 124Q106 114 95 124Q83 114 72 124Z" className="fill-roomera-error" />
      {/* Bottle */}
      <rect x="230" y="94" width="40" height="92" rx="9" className="fill-roomera-success" />
      <rect x="238" y="74" width="24" height="18" rx="4" className="fill-charcoal" />
      <rect x="230" y="122" width="40" height="22" className="fill-[var(--lp-sage)]" />
      {/* The empty space: something is still missing */}
      <path d="M362 84H394V128L418 146Q424 166 404 166L370 146Q362 141 362 132Z" fill="none" strokeWidth="4" strokeDasharray="9 8" className="stroke-muted" />
      {/* Keys */}
      <circle cx="104" cy="246" r="17" fill="none" strokeWidth="8" className="stroke-charcoal" />
      <path d="M116 258L148 292M136 280L146 270M146 290L156 280" strokeWidth="8" strokeLinecap="round" className="stroke-charcoal" />
      <rect x="78" y="268" width="26" height="36" rx="6" transform="rotate(14 91 286)" className="fill-marigold" />
      {/* ID card */}
      <path d="M234 198L250 246L266 198" fill="none" strokeWidth="7" className="stroke-roomera-error" />
      <rect x="220" y="244" width="60" height="74" rx="7" className="fill-roomera-white" />
      <circle cx="250" cy="270" r="12" className="fill-[var(--lp-skin)]" />
      <path d="M230 304Q250 278 270 304Z" className="fill-roomera-success" />
      {/* Headphones */}
      <path d="M350 288C346 244 366 226 382 226C398 226 418 244 414 288" fill="none" strokeWidth="9" className="stroke-charcoal" />
      <rect x="338" y="280" width="26" height="42" rx="12" className="fill-marigold" />
      <rect x="400" y="280" width="26" height="42" rx="12" className="fill-marigold" />
    </svg>
  )
}

export function LaundryScene() {
  return (
    <svg viewBox="0 0 400 380" aria-hidden="true" className="block h-auto w-full">
      <rect width="400" height="380" className="fill-[var(--lp-sky)]" />
      <rect y="344" width="400" height="36" className="fill-sand-deep" />
      {/* Shelf */}
      <rect x="40" y="116" width="320" height="10" rx="3" className="fill-charcoal" />
      <rect x="62" y="98" width="86" height="18" rx="8" className="fill-roomera-white" />
      <rect x="66" y="80" width="78" height="18" rx="8" className="fill-roomera-error" />
      <rect x="62" y="62" width="82" height="18" rx="8" className="fill-roomera-white" />
      <path d="M196 116V66H214V52H236V66H248V116Z" className="fill-roomera-success" />
      <rect x="204" y="80" width="36" height="22" rx="4" className="fill-marigold" />
      <rect x="282" y="76" width="54" height="40" rx="4" className="fill-marigold" />
      <circle cx="309" cy="96" r="11" className="fill-roomera-white" />
      {/* Machine */}
      <rect x="40" y="164" width="164" height="180" rx="10" className="fill-roomera-white" />
      <path d="M40 200H204" strokeWidth="4" className="stroke-roomera-border" />
      <rect x="56" y="176" width="46" height="13" rx="3" className="fill-sand-deep" />
      <circle cx="182" cy="182" r="8" className="fill-marigold" />
      <circle cx="122" cy="270" r="54" className="fill-charcoal" />
      <circle cx="122" cy="270" r="42" className="fill-[var(--lp-sky)]" />
      <path d="M82 284Q100 262 122 280Q142 296 162 278A42 42 0 0 1 82 284Z" className="fill-roomera-error" />
      <path d="M96 264Q110 240 132 254Q146 262 156 250A42 42 0 0 1 163 276Q142 296 122 280Q104 266 96 264Z" className="fill-marigold" />
      {/* Basket */}
      <path d="M236 262C230 236 254 224 268 236C276 214 306 216 312 236C334 226 356 242 350 262Z" className="fill-roomera-success" />
      <path d="M296 262C294 240 316 230 330 240C344 236 358 250 352 262Z" className="fill-roomera-white" />
      <path d="M226 260H362L348 344H240Z" className="fill-marigold" />
      <path d="M262 280L266 326M294 280V326M326 280L322 326" strokeWidth="8" strokeLinecap="round" className="stroke-marigold-shadow" />
    </svg>
  )
}

export function MessScene() {
  return (
    <svg viewBox="0 0 600 380" aria-hidden="true" className="block h-auto w-full">
      <rect width="600" height="380" className="fill-[var(--lp-sage)]" />
      <rect y="344" width="600" height="36" className="fill-sand-deep" />
      {/* Lamps */}
      <path d="M150 0V46M300 0V30M450 0V46" strokeWidth="4" className="stroke-charcoal" />
      <path d="M116 78Q120 46 150 46Q180 46 184 78ZM266 62Q270 30 300 30Q330 30 334 62ZM416 78Q420 46 450 46Q480 46 484 78Z" className="fill-marigold" />
      {/* Steam and pot */}
      <path d="M118 158Q106 142 118 128T118 100M152 158Q140 142 152 128T152 100" fill="none" strokeWidth="7" strokeLinecap="round" className="stroke-muted" />
      <rect x="70" y="180" width="130" height="80" rx="12" className="fill-charcoal" />
      <rect x="60" y="170" width="150" height="16" rx="8" className="fill-muted" />
      <path d="M58 212H70M200 212H212" strokeWidth="10" strokeLinecap="round" className="stroke-muted" />
      {/* Thali */}
      <rect x="244" y="112" width="206" height="148" rx="24" className="fill-roomera-white" />
      <rect x="256" y="124" width="182" height="124" rx="16" className="fill-sand" />
      <circle cx="294" cy="160" r="24" className="fill-roomera-white" />
      <circle cx="294" cy="160" r="17" className="fill-marigold" />
      <circle cx="350" cy="160" r="24" className="fill-roomera-white" />
      <circle cx="350" cy="160" r="17" className="fill-roomera-success" />
      <circle cx="404" cy="160" r="22" className="fill-roomera-white" />
      <circle cx="404" cy="160" r="15" className="fill-roomera-error" />
      <path d="M270 236Q274 200 306 198Q338 200 342 236Z" className="fill-roomera-white" />
      <circle cx="390" cy="214" r="27" className="fill-marigold-shadow" />
      <circle cx="382" cy="208" r="4" className="fill-sand-deep" /><circle cx="398" cy="220" r="5" className="fill-sand-deep" /><circle cx="396" cy="203" r="3" className="fill-sand-deep" />
      {/* Tumblers */}
      <path d="M482 196H532L526 260H488Z" className="fill-roomera-white" />
      <path d="M484 214H530L528 236H486Z" className="fill-marigold" />
      {/* Counter */}
      <rect x="36" y="258" width="528" height="18" rx="4" className="fill-cream" />
      <rect x="54" y="276" width="492" height="68" className="fill-marigold" />
      <path d="M176 276V344M300 276V344M424 276V344" strokeWidth="5" className="stroke-marigold-shadow" />
    </svg>
  )
}
