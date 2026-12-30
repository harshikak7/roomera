import SharedWindow from './illustrations/SharedWindow'
import PrimaryLink from './PrimaryLink'
import { AUTH_PATH } from './sections'

export default function LandingCTASection() {
  return (
    <section aria-labelledby="cta-heading" className="lp-dark bg-charcoal">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20 lg:px-12 lg:py-28">
        <div className="lg:order-2">
          <h2
            id="cta-heading"
            className="text-[clamp(2.75rem,11vw,5rem)] font-extrabold leading-none tracking-[-0.05em] text-cream lg:text-[clamp(3.75rem,5.4vw,5rem)]"
          >
            Your next chapter starts with the right people.
          </h2>
          <PrimaryLink to={AUTH_PATH} className="mt-10 w-full sm:w-auto">
            Get started
          </PrimaryLink>
        </div>
        <SharedWindow className="mx-auto h-auto w-full max-w-md lg:max-w-none" />
      </div>
    </section>
  )
}
