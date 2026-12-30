import { Link } from 'react-router-dom'

export default function PrimaryLink({ to, children, className = '' }) {
  return (
    <Link
      to={to}
      className={`inline-flex min-h-14 items-center justify-center whitespace-nowrap rounded-full bg-marigold px-8 font-bold text-charcoal shadow-[0_4px_0_var(--color-marigold-shadow)] transition-[transform,background-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-marigold-hover active:translate-y-0 active:shadow-none motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${className}`}
    >
      {children}
    </Link>
  )
}
