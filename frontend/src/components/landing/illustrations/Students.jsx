// Two illustrated students, drawn from the chest up. Each sits in a box that is
// 220 wide with the window sill at y = 320, so scenes can place them freely.

export function StudentWithBun({ children }) {
  return (
    <g>
      {/* Hair behind */}
      <circle cx="84" cy="104" r="27" className="fill-[var(--lp-hair-a)]" />
      <ellipse cx="103" cy="170" rx="52" ry="56" className="fill-[var(--lp-hair-a)]" />
      {/* Neck and jumper */}
      <rect x="91" y="200" width="34" height="50" rx="15" className="fill-[var(--lp-skin-a)]" />
      <path
        d="M22 340V300C22 258 52 238 88 234Q108 250 130 234C168 238 194 258 194 300V340Z"
        className="fill-roomera-success"
      />
      <path d="M84 234Q108 262 134 234" fill="none" strokeWidth="9" strokeLinecap="round" className="stroke-[var(--lp-sage)]" />
      {/* Face */}
      <ellipse cx="112" cy="174" rx="42" ry="47" className="fill-[var(--lp-skin-a)]" />
      <path
        d="M66 176C62 130 90 112 116 114C142 116 157 136 154 160C132 160 116 150 108 138C102 156 86 166 66 176Z"
        className="fill-[var(--lp-hair-a)]"
      />
      <circle cx="72" cy="184" r="9" className="fill-[var(--lp-skin-a)]" />
      <circle cx="72" cy="199" r="4" className="fill-marigold" />
      <circle cx="114" cy="177" r="4.5" className="fill-charcoal" />
      <circle cx="141" cy="177" r="4.5" className="fill-charcoal" />
      <path d="M115 196Q128 209 142 196" fill="none" strokeWidth="4.5" strokeLinecap="round" className="stroke-charcoal" />
      {children}
    </g>
  )
}

export function StudentWithHeadphones({ children, headphones = 'fill-marigold stroke-marigold' }) {
  return (
    <g>
      {/* Neck and striped tee */}
      <rect x="96" y="200" width="36" height="50" rx="15" className="fill-[var(--lp-skin-b)]" />
      <path
        d="M24 340V302C24 260 56 240 92 235Q114 252 136 235C172 240 200 260 200 302V340Z"
        className="fill-roomera-white"
      />
      <path
        d="M41 266H184M27 292H198M24 318H200"
        fill="none"
        strokeWidth="9"
        className="stroke-roomera-error"
      />
      {/* Face */}
      <ellipse cx="110" cy="174" rx="42" ry="47" className="fill-[var(--lp-skin-b)]" />
      {/* Curls */}
      <g className="fill-[var(--lp-hair-b)]">
        <circle cx="78" cy="138" r="19" />
        <circle cx="98" cy="122" r="21" />
        <circle cx="124" cy="119" r="22" />
        <circle cx="146" cy="136" r="20" />
        <circle cx="153" cy="158" r="15" />
      </g>
      {/* Headphones */}
      <g className={headphones}>
        <path d="M150 178C166 128 138 94 110 94C96 94 84 99 76 108" fill="none" strokeWidth="9" strokeLinecap="round" />
        <rect x="138" y="160" width="25" height="40" rx="12" stroke="none" />
      </g>
      <circle cx="82" cy="177" r="4.5" className="fill-charcoal" />
      <circle cx="109" cy="177" r="4.5" className="fill-charcoal" />
      <path d="M81 196Q94 210 109 196" fill="none" strokeWidth="4.5" strokeLinecap="round" className="stroke-charcoal" />
      {children}
    </g>
  )
}
