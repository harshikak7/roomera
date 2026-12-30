import { StudentWithBun, StudentWithHeadphones } from './Students'

const leftWindow = 'M60 520V300A115 115 0 0 1 290 300V520Z'
const rightWindow = 'M350 520V300A115 115 0 0 1 580 300V520Z'

function Can({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="34" height="42" rx="5" className="fill-roomera-white" />
      <path d="M0 11H34M0 31H34" strokeWidth="4" className="stroke-muted" />
    </g>
  )
}

export default function HostelWindows({ className = '' }) {
  return (
    <svg
      viewBox="0 0 640 720"
      role="img"
      aria-label="Illustration: two students lean out of neighbouring hostel windows, talking through a string-and-can phone. One room is bright and tidy, the other is lamplit at night."
      className={className}
    >
      <defs>
        <clipPath id="lp-window-left"><path d={leftWindow} /></clipPath>
        <clipPath id="lp-window-right"><path d={rightWindow} /></clipPath>
      </defs>

      {/* Rooftop: water tank and washing line */}
      <g strokeLinecap="round" className="stroke-charcoal">
        <path d="M458 132V96M542 132V96" strokeWidth="8" />
        <path d="M74 132V26M372 132V26" strokeWidth="7" />
        <path d="M74 34Q223 62 372 34" fill="none" strokeWidth="3" />
      </g>
      <path d="M442 34Q500 10 558 34V94Q558 102 550 102H450Q442 102 442 94Z" className="fill-charcoal" />
      <path d="M442 54H558M442 74H558" strokeWidth="4" className="stroke-muted" />
      <path d="M112 43L130 38Q140 48 150 41L168 45L180 62L166 71L162 66V104H118V65L113 69L100 59Z" className="fill-roomera-error" />
      <path d="M200 48L262 48V108H200Z" className="fill-[var(--lp-sky)]" />
      <path d="M200 92H262" strokeWidth="6" className="stroke-roomera-white" />
      <path d="M286 47H304V74L318 84Q320 95 308 94L290 83Q286 80 286 74Z" className="fill-roomera-success" />
      <path d="M328 42H346V69L360 79Q362 90 350 89L332 78Q328 75 328 69Z" className="fill-sand-deep" />

      {/* Building */}
      <rect x="26" y="146" width="588" height="574" className="fill-marigold" />
      <rect x="8" y="126" width="624" height="30" rx="6" className="fill-marigold-shadow" />

      <path d="M46 190H78M46 206H60M562 190H594M580 206H594M304 200H336M310 216H330M46 566H70M220 600H244M394 578H418M570 600H594M46 700H86M214 690H240M398 700H424" strokeWidth="6" strokeLinecap="round" className="stroke-marigold-shadow" />

      {/* Left room: morning */}
      <path d="M44 520V300A131 131 0 0 1 306 300V520Z" className="fill-cream" />
      <g clipPath="url(#lp-window-left)">
        <rect x="60" y="180" width="230" height="340" className="fill-[var(--lp-sky)]" />
        <circle cx="250" cy="254" r="26" className="fill-marigold" />
        <path d="M60 292H128" strokeWidth="8" className="stroke-muted" />
        <rect x="68" y="248" width="13" height="40" className="fill-roomera-error" />
        <rect x="83" y="240" width="15" height="48" className="fill-charcoal" />
        <rect x="100" y="252" width="12" height="36" className="fill-roomera-white" />
        <g className="lp-lean-in">
          <g transform="translate(62 200)">
            <StudentWithBun>
              <path d="M178 300L200 268L176 214" fill="none" strokeWidth="32" strokeLinecap="round" strokeLinejoin="round" className="stroke-roomera-success" />
              <circle cx="172" cy="204" r="17" className="fill-[var(--lp-skin-a)]" />
            </StudentWithBun>
          </g>
        </g>
      </g>

      {/* Right room: late evening */}
      <path d="M334 520V300A131 131 0 0 1 596 300V520Z" className="fill-cream" />
      <g clipPath="url(#lp-window-right)">
        <rect x="350" y="180" width="230" height="340" className="fill-charcoal" />
        <path d="M534 180V226" strokeWidth="4" className="stroke-cream" />
        <path d="M506 254Q510 224 534 224Q558 224 562 254Z" className="fill-marigold" />
        <rect x="362" y="262" width="44" height="58" rx="3" className="fill-sand" />
        <circle cx="384" cy="284" r="9" className="fill-roomera-error" />
        <path d="M370 312L384 296L398 312Z" className="fill-roomera-success" />
        <g className="lp-lean-in">
          <g transform="translate(356 200)">
            <StudentWithHeadphones>
              <path d="M44 300L20 268L42 216" fill="none" strokeWidth="32" strokeLinecap="round" strokeLinejoin="round" className="stroke-roomera-error" />
              <circle cx="46" cy="206" r="17" className="fill-[var(--lp-skin-b)]" />
            </StudentWithHeadphones>
          </g>
        </g>
      </g>

      {/* The line between them */}
      <path d="M262 388Q320 446 378 388" fill="none" strokeWidth="4" className="stroke-charcoal" />
      <Can x={232} y={366} />
      <Can x={374} y={366} />

      {/* Sills and what sits on them */}
      <rect x="32" y="516" width="286" height="24" rx="5" className="fill-roomera-white" />
      <rect x="322" y="516" width="286" height="24" rx="5" className="fill-roomera-white" />
      <path d="M74 484H112L107 516H79Z" className="fill-roomera-error" />
      <path d="M93 486C92 462 78 452 68 454C68 470 80 482 93 486ZM93 486C92 456 102 442 116 440C118 460 108 478 93 486Z" className="fill-roomera-success" />
      <rect x="506" y="502" width="72" height="14" rx="3" className="fill-roomera-success" />
      <rect x="514" y="488" width="60" height="14" rx="3" className="fill-sand" />
      <path d="M526 462H552V482Q552 488 546 488H532Q526 488 526 482ZM552 467H558Q564 474 558 481H552" strokeWidth="4" className="fill-marigold stroke-marigold" />

      {/* Ground floor */}
      <path d="M262 720V626A58 58 0 0 1 378 626V720Z" className="fill-charcoal" />
      <circle cx="358" cy="662" r="7" className="fill-marigold" />
      <rect x="82" y="586" width="124" height="78" rx="6" className="fill-charcoal" />
      <path d="M113 586V664M144 586V664M175 586V664" strokeWidth="5" className="stroke-marigold-shadow" />
      <rect x="434" y="586" width="124" height="78" rx="6" className="fill-sand" />
      <path d="M478 664C474 634 484 622 492 618L490 602L501 610H511L522 602L520 620C530 634 530 648 528 664ZM528 660C546 660 548 646 542 636" strokeLinejoin="round" strokeWidth="5" className="fill-charcoal stroke-charcoal" />
      <circle cx="500" cy="619" r="2.5" className="fill-marigold" />
      <circle cx="512" cy="619" r="2.5" className="fill-marigold" />
      <rect x="426" y="660" width="140" height="12" rx="4" className="fill-roomera-white" />
    </svg>
  )
}
