import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

// Opens as a new floor of the building: straight after its own room on phones,
// across the full width from md.
export default function ServicePreview({ id, title, onClose, children }) {
  const panelRef = useRef(null)

  useEffect(() => {
    panelRef.current?.scrollIntoView({ block: 'nearest' })
  }, [])

  return (
    <section
      ref={panelRef}
      id={id}
      aria-labelledby={`${id}-title`}
      className="relative scroll-mb-6 scroll-mt-24 bg-roomera-white p-6 md:order-last md:col-span-3 lg:p-10"
    >
      <h4
        id={`${id}-title`}
        className="max-w-2xl pr-12 text-2xl font-extrabold leading-tight tracking-[-0.03em] text-charcoal lg:text-3xl"
      >
        {title}
      </h4>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close preview"
        className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-control text-charcoal hover:bg-sand active:bg-sand-deep lg:right-7 lg:top-7"
      >
        <X size={22} aria-hidden="true" />
      </button>
      {children}
    </section>
  )
}
