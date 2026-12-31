import { Check } from 'lucide-react'
import RoomPlan from './illustrations/RoomPlan'
import PrimaryLink from './PrimaryLink'
import SecondaryLink from './SecondaryLink'
import { AUTH_PATH, DEMO_PATH } from './sections'

const sharedHabits = ['Lights out by eleven', 'Quiet while studying', 'Tidy desks, most days']

export default function HeroSection() {
  return (
    <section aria-labelledby="hero-heading" className="pt-16 md:pt-[72px]">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 pb-16 pt-8 sm:px-8 sm:pt-14 lg:min-h-[min(calc(100svh-72px),54rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-16 lg:px-12 lg:py-10">
        <div>
          <h1
            id="hero-heading"
            className="text-[clamp(3rem,13.5vw,6rem)] font-extrabold leading-[1.02] tracking-[-0.055em] text-charcoal lg:text-[clamp(4.25rem,6.4vw,6rem)]"
          >
            <span className="block">Find your people.</span>
            <span className="block">Feel at home.</span>
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-8 text-muted">
            Finding a place to stay is one thing. Finding people you’re
            comfortable living with is another. Roomera helps students discover
            roommates who fit their lifestyle.
          </p>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
            <PrimaryLink to={AUTH_PATH}>Find your roommate</PrimaryLink>
            <SecondaryLink
              to={DEMO_PATH}
              className="border-charcoal text-charcoal hover:bg-charcoal hover:text-roomera-white"
            >
              Explore Roomera
            </SecondaryLink>
          </div>
          <p className="mt-4 text-sm leading-6 text-muted">
            Explore opens an interactive demo with sample data. No login needed.
          </p>
        </div>

        <div className="mx-auto w-full max-w-md sm:max-w-lg lg:max-w-[34rem]">
          <RoomPlan className="h-auto w-full" />
          <ul aria-label="Habits these roommates share" className="mt-5 flex flex-wrap gap-x-6 gap-y-1">
            {sharedHabits.map((habit) => (
              <li key={habit} className="flex items-center gap-1.5 text-sm font-medium leading-6 text-charcoal">
                <Check size={16} aria-hidden="true" className="shrink-0 text-roomera-success" />
                {habit}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
