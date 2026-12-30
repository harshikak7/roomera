import ServiceItem from './ServiceItem'
import { LaundryScene, LostAndFoundScene, MessScene } from './illustrations/ServiceScenes'
import { SERVICES_ID } from './sections'

// Information only. None of these services has a working module yet, so there
// are no actions here on purpose.
export default function StudentServicesSection() {
  return (
    <section
      id={SERVICES_ID}
      data-anchor
      aria-labelledby="services-heading"
      className="bg-sand pt-20 lg:pt-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="mb-12 max-w-3xl lg:mb-16">
          <h2
            id="services-heading"
            className="text-4xl font-extrabold leading-[1.05] tracking-[-0.045em] text-charcoal sm:text-5xl"
          >
            Hostel life is bigger than your room.
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-8 text-muted">
            We’re planning three everyday services under the same roof.
            They aren’t available in Roomera yet.
          </p>
        </div>

        {/* One building, cut open. The dark gaps are its walls and floors. */}
        <div className="-mx-2 h-5 rounded-t-md bg-charcoal sm:-mx-4" />
        <ul className="grid gap-2.5 bg-charcoal px-2.5 pt-2.5 md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,6fr)]">
          <ServiceItem
            title="Lost & Found"
            description="A place to look for misplaced belongings, or share something you’ve found."
          >
            <LostAndFoundScene />
          </ServiceItem>
          <ServiceItem
            title="Laundry"
            description="A convenient laundry service for hostel residents."
          >
            <LaundryScene />
          </ServiceItem>
          <ServiceItem
            title="Food & Mess"
            description="Mess and meal services that make everyday campus living easier."
          >
            <MessScene />
          </ServiceItem>
        </ul>
      </div>
    </section>
  )
}
