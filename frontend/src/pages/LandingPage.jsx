import { Link } from 'react-router-dom'
import Navbar from '../components/common/Navbar'

export default function LandingPage() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-cream px-6 py-7 sm:px-7 lg:px-20">
<Navbar />
      {/* Background decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full border border-marigold-shadow/15 sm:right-[8%] sm:h-96 sm:w-96"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 top-24 h-56 w-56 rounded-full border border-marigold-shadow/10 sm:right-[10%] sm:top-32 sm:h-72 sm:w-72"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-sand/60 blur-3xl"
      />

      {/* Main content */}
      <section className="relative z-10 my-auto w-full max-w-6xl py-24 sm:py-32">

        <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-marigold-shadow/25 bg-sand/60 px-4 py-2.5">
          <span className="h-2 w-2 rounded-full bg-marigold-shadow" />

          <span className="text-xs font-semibold tracking-wide text-muted sm:text-sm">
            A better way to share your space
          </span>
        </div>

        <h1 className="max-w-4xl text-display font-extrabold tracking-[-0.065em] text-charcoal">
          Find a roomie.
          <br />

          <span className="text-marigold-shadow">
            Find your comfort.
          </span>
        </h1>

        <p className="mt-7 max-w-xl text-base leading-8 text-muted sm:text-lg">
          Roomera is a student roommate finder designed to bring together
          people with compatible lifestyles, habits and preferences.
        </p>

        <div className="mt-10 flex flex-col items-start gap-6 sm:flex-row sm:items-center">

          <Link
            to="/auth"
            className="group inline-flex min-h-14 w-full items-center justify-center gap-5 rounded-full bg-marigold px-8 font-bold text-charcoal shadow-[0_4px_0_var(--color-marigold-shadow)] transition duration-200 hover:-translate-y-1 hover:bg-marigold-hover active:translate-y-0 active:shadow-none sm:w-auto"
          >
            <span>Find your roomie</span>

            <span
              aria-hidden="true"
              className="text-xl transition-transform duration-200 group-hover:translate-x-1"
            >
              →
            </span>
          </Link>

          <div className="inline-flex items-center gap-2.5 text-xs font-medium text-muted sm:text-sm">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-roomera-success opacity-25" />
              <span className="relative h-2.5 w-2.5 rounded-full bg-roomera-success" />
            </span>

            <span>Platform UI coming soon</span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 flex flex-col items-start justify-between gap-3 border-t border-roomera-border py-6 text-xs text-muted sm:flex-row sm:items-center">

        <span className="font-extrabold tracking-[0.15em] text-charcoal">
          ROOMERA
        </span>

        <span>Made for better shared living.</span>
      </footer>
    </main>
  )
}
