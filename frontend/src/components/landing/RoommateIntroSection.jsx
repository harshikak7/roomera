import RoomTryout from './RoomTryout'
import { ROOMMATES_ID } from './sections'

const facts = [
  {
    title: 'Who you’ll see',
    text: 'Students of your own gender, from your own institution. That’s how hostel rooms are shared, so it’s how suggestions work.',
  },
  {
    title: 'What gets compared',
    text: 'Sleep, study, tidiness, noise, boundaries, visitors and how social you are day to day.',
  },
  {
    title: 'When you can talk',
    text: 'Once both of you are interested in sharing. Until then, nobody can message you.',
  },
]

export default function RoommateIntroSection() {
  return (
    <section
      id={ROOMMATES_ID}
      data-anchor
      aria-labelledby="roommates-heading"
      className="border-t border-roomera-border"
    >
      <div className="mx-auto max-w-7xl px-5 pb-20 pt-20 sm:px-8 lg:px-12 lg:pb-32 lg:pt-28">
        <div className="mb-12 lg:mb-16">
          <h2
            id="roommates-heading"
            className="text-4xl font-extrabold leading-[1.05] tracking-[-0.045em] text-charcoal sm:text-5xl lg:text-6xl"
          >
            <span className="block">More than sharing a room.</span>{' '}
            <span className="block">Finding your kind of people.</span>
          </h2>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">
            Small habits decide how a shared room feels. Change a few and see.
          </p>
        </div>

        <RoomTryout />

        <dl className="mt-16 border-b border-roomera-border lg:mt-24">
          {facts.map(({ title, text }) => (
            <div
              key={title}
              className="grid gap-2 border-t border-roomera-border py-7 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14 lg:py-9"
            >
              <dt className="text-2xl font-extrabold tracking-[-0.03em] text-charcoal lg:text-3xl">
                {title}
              </dt>
              <dd className="max-w-xl text-lg leading-8 text-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
