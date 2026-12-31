import RoomKey from './illustrations/RoomKey'
import PrimaryLink from './PrimaryLink'
import SecondaryLink from './SecondaryLink'
import { AUTH_PATH, DEMO_PATH } from './sections'

export default function LandingCTASection() {
  return (
    <section aria-labelledby="cta-heading" className="lp-dark bg-charcoal">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-20 sm:px-8 md:grid-cols-[minmax(0,1fr)_auto] lg:gap-20 lg:px-12 lg:py-28">
        <div>
          <h2
            id="cta-heading"
            className="max-w-4xl text-[clamp(2.75rem,11vw,5rem)] font-extrabold leading-[1.02] tracking-[-0.05em] text-cream md:text-[clamp(3.25rem,6vw,5rem)]"
          >
            Your next chapter starts with the right people.
          </h2>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <PrimaryLink to={AUTH_PATH}>Get started</PrimaryLink>
            <SecondaryLink
              to={DEMO_PATH}
              className="border-cream text-cream hover:bg-cream hover:text-charcoal"
            >
              Try the demo first
            </SecondaryLink>
          </div>
        </div>
        <RoomKey className="hidden h-auto w-44 md:block lg:w-64" />
      </div>
    </section>
  )
}
