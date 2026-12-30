import HostelWindows from './illustrations/HostelWindows'
import PrimaryLink from './PrimaryLink'
import { AUTH_PATH, ROOMMATES_ID } from './sections'

export default function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="border-b-4 border-charcoal pt-16 md:pt-[72px]"
    >
      <div className="mx-auto grid max-w-7xl px-5 sm:px-8 lg:min-h-[min(calc(100svh-76px),54rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12 lg:px-12">
        <div className="pb-12 pt-8 sm:pt-14 lg:self-center lg:py-10">
          <h1
            id="hero-heading"
            className="text-[clamp(3rem,13.5vw,6rem)] font-extrabold leading-[1.02] tracking-[-0.055em] text-charcoal lg:text-[clamp(4.5rem,6.6vw,6rem)]"
          >
            <span className="block">Find your people.</span>
            <span className="block">Feel at home.</span>
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-8 text-muted">
            Finding a place to stay is one thing. Finding people you’re
            comfortable living with is another. Roomera helps students discover
            roommates who fit their lifestyle.
          </p>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
            <PrimaryLink to={AUTH_PATH}>Find your roommate</PrimaryLink>
            <a
              href={`#${ROOMMATES_ID}`}
              className="inline-flex min-h-11 items-center justify-center whitespace-nowrap font-bold text-charcoal underline decoration-marigold-shadow decoration-2 underline-offset-8 hover:decoration-charcoal"
            >
              Explore Roomera
            </a>
          </div>
        </div>

        <HostelWindows className="mx-auto h-auto w-full max-w-md self-end sm:max-w-lg lg:max-h-[calc(100svh-6rem)] lg:max-w-none" />
      </div>
    </section>
  )
}
