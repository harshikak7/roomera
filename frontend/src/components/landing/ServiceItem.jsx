import { ChevronDown } from 'lucide-react'

export default function ServiceItem({ title, description, cta, scene, open, panelId, onToggle }) {
  return (
    <article className="flex flex-col bg-cream">
      {scene}
      <div className="flex flex-1 flex-col items-start p-6 lg:p-8">
        <h3 className="text-2xl font-extrabold tracking-[-0.03em] text-charcoal">{title}</h3>
        <p className="mb-6 mt-2 max-w-sm leading-7 text-muted">{description}</p>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="mt-auto flex min-h-12 w-full items-center justify-between gap-3 rounded-control border-2 border-charcoal px-4 py-2 text-left text-sm font-bold leading-5 text-charcoal transition-colors duration-200 hover:bg-sand active:bg-sand-deep aria-expanded:bg-charcoal aria-expanded:text-roomera-white motion-reduce:transition-none"
        >
          {cta}
          <ChevronDown
            size={20}
            aria-hidden="true"
            className={`shrink-0 transition-transform duration-200 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
          />
        </button>
      </div>
    </article>
  )
}
