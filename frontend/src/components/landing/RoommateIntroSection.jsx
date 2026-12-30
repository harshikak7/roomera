import RoomTryout from './RoomTryout'
import { ROOMMATES_ID } from './sections'

// `gap` is how far apart the two dots sit: strangers at first, side by side at the end.
const steps = [
  {
    title: 'Discover students from your institution',
    text: 'Everyone signs in with an approved college email.',
    gap: 44,
  },
  {
    title: 'Compare how you like to live',
    text: 'Sleep, study, tidiness, noise and visitors.',
    gap: 30,
  },
  {
    title: 'Find compatible routines',
    text: 'See where your everyday habits line up.',
    gap: 18,
  },
  {
    title: 'Connect when you’re both interested',
    text: 'Chat opens once the interest is mutual.',
    gap: 0,
  },
]

function ConvergingPaths() {
  return (
    <svg viewBox="0 0 1200 124" aria-hidden="true" className="hidden h-auto w-full md:block">
      <path d="M14 18C160 18 180 32 314 32S480 44 614 44S780 62 914 62" fill="none" strokeWidth="4" className="stroke-charcoal" />
      <path d="M14 106C160 106 180 92 314 92S480 80 614 80S780 62 914 62" fill="none" strokeWidth="4" className="stroke-marigold-shadow" />
      {steps.slice(0, 3).map(({ title, gap }, index) => (
        <g key={title}>
          <circle cx={14 + index * 300} cy={62 - gap} r="11" className="fill-charcoal" />
          <circle cx={14 + index * 300} cy={62 + gap} r="11" className="fill-marigold" />
        </g>
      ))}
      <circle cx="922" cy="62" r="22" className="fill-charcoal" />
      <circle cx="968" cy="62" r="22" className="fill-marigold" />
    </svg>
  )
}

function DotPair({ gap }) {
  return (
    <svg viewBox="0 0 120 24" width="120" height="24" aria-hidden="true" className="mb-3 md:hidden">
      <path d={`M12 12H${36 + gap * 1.6}`} strokeWidth="3" className="stroke-roomera-border" />
      <circle cx="12" cy="12" r="11" className="fill-charcoal" />
      <circle cx={35 + gap * 1.6} cy="12" r="11" className="fill-marigold" />
    </svg>
  )
}

export default function RoommateIntroSection() {
  return (
    <section
      id={ROOMMATES_ID}
      data-anchor
      aria-labelledby="roommates-heading"
      className="mx-auto max-w-7xl px-5 pb-20 pt-20 sm:px-8 lg:px-12 lg:pb-36 lg:pt-32"
    >
      <div className="mb-12 lg:mb-16">
        <h2
          id="roommates-heading"
          className="text-4xl font-extrabold leading-[1.05] tracking-[-0.045em] text-charcoal sm:text-5xl lg:text-6xl"
        >
          <span className="block">More than sharing a room.</span>{' '}
          <span className="block">Finding your kind of people.</span>
        </h2>
        <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
          The little habits decide how a shared room feels. Change a few and see.
        </p>
      </div>

      <RoomTryout />

      <div className="mt-20 lg:mt-28">
        <ConvergingPaths />
        <ol className="grid gap-10 md:mt-6 md:grid-cols-4 md:gap-0">
          {steps.map(({ title, text, gap }) => (
            <li key={title} className="md:pr-8">
              <DotPair gap={gap} />
              <h3 className="text-lg font-bold leading-6 text-charcoal lg:text-xl lg:leading-7">
                {title}
              </h3>
              <p className="mt-2 leading-7 text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
