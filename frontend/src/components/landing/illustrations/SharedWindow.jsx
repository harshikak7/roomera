import { StudentWithBun, StudentWithHeadphones } from './Students'

const opening = 'M110 520V300A210 210 0 0 1 530 300V520Z'

export default function SharedWindow({ className = '' }) {
  return (
    <svg
      viewBox="0 0 640 620"
      role="img"
      aria-label="Illustration: the same two students at night, now side by side in one warmly lit window. Their string-and-can phone lies unused on the sill."
      className={className}
    >
      <defs>
        <clipPath id="lp-window-shared"><path d={opening} /></clipPath>
      </defs>
      <path d="M94 520V300A226 226 0 0 1 546 300V520Z" className="fill-cream" />
      <g clipPath="url(#lp-window-shared)">
        <rect x="110" y="90" width="420" height="430" className="fill-marigold" />
        {/* Bunting and shelf */}
        <path d="M130 200Q320 268 510 200" fill="none" strokeWidth="4" className="stroke-charcoal" />
        <path d="M184 216L212 224L194 248ZM250 231L280 234L264 260ZM358 234L388 231L376 260ZM426 224L454 216L444 248Z" className="fill-roomera-white" />
        <path d="M304 235H336L320 264Z" className="fill-roomera-error" />
        <g transform="translate(112 200)"><StudentWithBun /></g>
        <g transform="translate(306 200)"><StudentWithHeadphones headphones="fill-roomera-white stroke-roomera-white" /></g>
      </g>
      <rect x="66" y="516" width="508" height="28" rx="6" className="fill-roomera-white" />
      {/* The phone they no longer need */}
      <path d="M262 508C290 540 268 574 304 574S330 530 352 508" fill="none" strokeWidth="4" className="stroke-marigold" />
      <rect x="236" y="476" width="32" height="40" rx="5" className="fill-roomera-white" />
      <path d="M236 487H268M236 505H268" strokeWidth="4" className="stroke-muted" />
      <rect x="346" y="476" width="32" height="40" rx="5" className="fill-roomera-white" />
      <path d="M346 487H378M346 505H378" strokeWidth="4" className="stroke-muted" />
      {/* Plant, now shared */}
      <path d="M478 484H518L512 516H484Z" className="fill-roomera-error" />
      <path d="M498 486C497 458 481 446 470 448C470 466 484 480 498 486ZM498 486C497 450 508 434 524 432C526 456 514 478 498 486Z" className="fill-roomera-success" />
    </svg>
  )
}
