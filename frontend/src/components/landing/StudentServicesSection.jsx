import { Fragment, useRef, useState } from 'react'
import ServiceItem from './ServiceItem'
import ServicePreview from './ServicePreview'
import { FoodPreview, LaundryPreview, LostAndFoundPreview } from './servicePreviews'
import { LaundryScene, LostAndFoundScene, MessScene } from './illustrations/ServiceScenes'
import { SERVICES_ID } from './sections'

const services = [
  {
    id: 'lost-and-found',
    title: 'Lost & Found',
    description: 'A place to look for misplaced belongings, or share something you’ve found.',
    cta: 'Explore Lost & Found',
    previewTitle: 'Getting things back to their owners',
    Scene: LostAndFoundScene,
    Preview: LostAndFoundPreview,
  },
  {
    id: 'laundry',
    title: 'Laundry',
    description: 'A convenient laundry service for hostel residents.',
    cta: 'View Laundry Services',
    previewTitle: 'Clean clothes, less planning',
    Scene: LaundryScene,
    Preview: LaundryPreview,
  },
  {
    id: 'food-and-mess',
    title: 'Food & Mess',
    description: 'Mess and meal services that make everyday campus living easier.',
    cta: 'Explore Food Services',
    previewTitle: 'Every meal of the hostel day',
    Scene: MessScene,
    Preview: FoodPreview,
  },
]

export default function StudentServicesSection() {
  const [openId, setOpenId] = useState(null)
  const buildingRef = useRef(null)

  function closePreview(panelId) {
    setOpenId(null)
    buildingRef.current?.querySelector(`[aria-controls="${panelId}"]`)?.focus()
  }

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
            We’re planning three everyday services under the same roof. They
            aren’t available yet, but you can see what’s coming.
          </p>
        </div>

        {/* One building, cut open. The dark gaps are its walls and floors. */}
        <div className="-mx-2 h-5 rounded-t-md bg-charcoal sm:-mx-4" />
        <div
          ref={buildingRef}
          className="grid gap-2.5 bg-charcoal px-2.5 pt-2.5 md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,6fr)]"
        >
          {services.map(({ id, title, description, cta, previewTitle, Scene, Preview }) => {
            const open = openId === id
            const panelId = `${id}-preview`

            return (
              <Fragment key={id}>
                <ServiceItem
                  title={title}
                  description={description}
                  cta={cta}
                  scene={<Scene />}
                  open={open}
                  panelId={panelId}
                  onToggle={() => setOpenId(open ? null : id)}
                />
                {open && (
                  <ServicePreview id={panelId} title={previewTitle} onClose={() => closePreview(panelId)}>
                    <Preview />
                  </ServicePreview>
                )}
              </Fragment>
            )
          })}
        </div>
      </div>
    </section>
  )
}
