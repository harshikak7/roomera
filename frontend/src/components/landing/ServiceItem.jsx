export default function ServiceItem({ title, description, children }) {
  return (
    <li className="flex flex-col bg-cream">
      {children}
      <div className="flex-1 p-6 lg:p-8">
        <h3 className="text-2xl font-extrabold tracking-[-0.03em] text-charcoal">{title}</h3>
        <p className="mt-2 max-w-sm leading-7 text-muted">{description}</p>
      </div>
    </li>
  )
}
