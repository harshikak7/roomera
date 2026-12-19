
export default function DashboardSectionPage({ title, description }) {
  return (
    <div className="space-y-7">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-marigold-shadow">
          ROOMERA STUDENT PORTAL
        </p>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-charcoal">
          {title}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          {description}
        </p>
      </div>

      <section className="flex min-h-[300px] flex-col items-center justify-center rounded-card border border-dashed border-roomera-border bg-white px-6 py-12 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sand text-2xl text-charcoal">
          ✳
        </div>
        <h3 className="mt-5 text-lg font-extrabold text-charcoal">
          This space is being prepared.
        </h3>
        <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
          We’ll build this section as part of the upcoming Roomera modules.
        </p>
      </section>
    </div>
  )
}
