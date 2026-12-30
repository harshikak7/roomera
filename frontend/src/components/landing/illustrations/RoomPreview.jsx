function Layer({ show, children }) {
  return (
    <g
      className={`transition-opacity duration-300 motion-reduce:transition-none ${
        show ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {children}
    </g>
  )
}

const surface = 'transition-[fill] duration-300 motion-reduce:transition-none'

export default function RoomPreview({ early, tidy, quiet, label, className = '' }) {
  return (
    <svg viewBox="0 0 760 560" role="img" aria-label={label} className={className}>
      {/* Walls and floor */}
      <rect width="760" height="560" className={`${surface} ${early ? 'fill-sand' : 'fill-charcoal'}`} />
      <rect y="440" width="760" height="120" className={`${surface} ${early ? 'fill-sand-deep' : 'fill-muted'}`} />
      <ellipse cx="400" cy="506" rx="180" ry="32" className="fill-marigold" />

      {/* Window */}
      <path d="M292 292V158A84 84 0 0 1 460 158V292Z" className="fill-roomera-white" />
      <path d="M306 280V158A70 70 0 0 1 446 158V280Z" className="fill-[var(--lp-sky)]" />
      <Layer show={early}><circle cx="404" cy="190" r="28" className="fill-marigold" /></Layer>
      <Layer show={!early}>
        <path d="M306 280V158A70 70 0 0 1 446 158V280Z" className="fill-charcoal" />
        <path d="M410 146A32 32 0 1 0 424 194A27 27 0 0 1 410 146Z" className="fill-marigold" />
        <g className="fill-cream">
          <circle cx="336" cy="160" r="3.5" /><circle cx="352" cy="222" r="3" /><circle cx="426" cy="244" r="3.5" />
        </g>
      </Layer>
      <path d="M376 90V286M300 232H452" strokeWidth="8" className="stroke-roomera-white" />
      <rect x="278" y="286" width="196" height="16" rx="4" className="fill-roomera-white" />

      {/* Bed */}
      <rect x="28" y="296" width="20" height="184" rx="6" className="fill-marigold-shadow" />
      <rect x="312" y="372" width="18" height="108" rx="6" className="fill-marigold-shadow" />
      <rect x="40" y="410" width="280" height="40" className="fill-marigold-shadow" />
      <rect x="46" y="368" width="268" height="48" rx="12" className="fill-roomera-white" />
      <Layer show={tidy}>
        <rect x="56" y="338" width="78" height="36" rx="14" className="fill-roomera-white" />
        <path d="M142 362H302Q314 362 314 374V424H142Z" className="fill-roomera-success" />
        <path d="M142 362H172V424H142Z" className="fill-[var(--lp-sage)]" />
      </Layer>
      <Layer show={!tidy}>
        <rect x="58" y="326" width="80" height="38" rx="15" transform="rotate(-24 98 345)" className="fill-roomera-white" />
        <path d="M150 384C156 344 190 370 208 344C226 320 254 356 270 346C300 334 322 360 318 392C314 424 330 440 312 470C300 488 282 470 270 452C250 428 224 444 200 430C176 418 146 420 150 384Z" className="fill-roomera-success" />
        <path d="M196 374Q220 392 246 372M262 396Q284 412 300 392" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-[var(--lp-sage)]" />
      </Layer>

      {/* Desk and lamp */}
      <path d="M500 356V480M712 356V480" strokeWidth="14" className="stroke-roomera-error" />
      <rect x="480" y="340" width="252" height="18" rx="5" className="fill-roomera-error" />
      <Layer show={!early}><path d="M640 262L590 340H732L690 256Z" className="fill-marigold/40" /></Layer>
      <path d="M714 340V270L672 236" fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" className="stroke-muted" />
      <rect x="696" y="332" width="36" height="9" rx="4" className="fill-muted" />
      <path d="M638 264L654 226L694 246L690 258Z" className="fill-marigold" />

      <Layer show={tidy}>
        <rect x="498" y="276" width="18" height="64" className="fill-roomera-success" />
        <rect x="518" y="266" width="22" height="74" className="fill-marigold" />
        <rect x="542" y="282" width="16" height="58" className="fill-roomera-white" />
        <rect x="560" y="272" width="18" height="68" className="fill-muted" />
        <path d="M606 316H638L634 340H610Z" className="fill-roomera-white" />
        <path d="M616 318L610 288M622 318V280M628 318L636 290" strokeWidth="5" strokeLinecap="round" className="stroke-marigold-shadow" />
      </Layer>
      <Layer show={!tidy}>
        <rect x="496" y="324" width="86" height="16" className="fill-roomera-success" />
        <rect x="504" y="308" width="74" height="16" transform="rotate(-5 541 316)" className="fill-marigold" />
        <rect x="498" y="290" width="70" height="15" transform="rotate(7 533 297)" className="fill-roomera-white" />
        <path d="M596 312H622V340H596ZM622 318H630V330H622" strokeWidth="4" className="fill-roomera-white stroke-roomera-white" />
        <path d="M634 316H658V340H634Z" className="fill-muted" />
        {/* On the floor */}
        <path d="M430 476L452 466Q466 478 480 466L502 474L516 496L498 506L492 498L496 524H436L440 498L432 504L416 490Z" className="fill-roomera-white" />
        <path d="M350 486L374 480L382 506L404 512Q408 526 394 526L364 520Q356 517 356 510Z" className="fill-roomera-error" />
        <path d="M560 500Q590 494 598 510L628 516Q638 520 636 530H560Z" className="fill-roomera-success" />
        <path d="M560 530H638" strokeWidth="7" strokeLinecap="round" className="stroke-roomera-white" />
      </Layer>

      {/* Sound */}
      <path d="M534 176H714" strokeWidth="10" strokeLinecap="round" className="stroke-marigold-shadow" />
      <Layer show={quiet}>
        <path d="M566 176C562 132 590 112 612 112C634 112 662 132 658 176" fill="none" strokeWidth="9" className="stroke-roomera-error" />
        <rect x="552" y="140" width="26" height="36" rx="11" className="fill-roomera-error" />
        <rect x="646" y="140" width="26" height="36" rx="11" className="fill-roomera-error" />
      </Layer>
      <Layer show={!quiet}>
        <rect x="548" y="90" width="66" height="82" rx="9" className="fill-roomera-error" />
        <circle cx="581" cy="112" r="9" className="fill-sand" />
        <circle cx="581" cy="145" r="18" className="fill-sand" />
        <circle cx="581" cy="145" r="7" className="fill-roomera-error" />
        <g className="fill-marigold-shadow stroke-marigold-shadow" strokeWidth="5" strokeLinecap="round">
          <circle cx="642" cy="118" r="7" /><path d="M648 118V84L664 90" fill="none" />
          <circle cx="684" cy="92" r="7" /><path d="M690 92V56L706 62" fill="none" />
        </g>
        {/* Guitar by the bed */}
        <g transform="rotate(10 226 240)">
          <path d="M226 74V190" strokeWidth="13" className="stroke-marigold-shadow" />
          <rect x="215" y="52" width="22" height="32" rx="5" className="fill-roomera-error" />
          <path d="M226 178C250 178 254 200 248 214C264 226 266 278 226 278C186 278 188 226 204 214C198 200 202 178 226 178Z" className="fill-roomera-error" />
          <circle cx="226" cy="222" r="12" className="fill-sand" />
        </g>
      </Layer>
    </svg>
  )
}
