import { Link } from 'react-router-dom'

export default function SecondaryLink({ to, children, className = '' }) {
  return (
    <Link
      to={to}
      className={`inline-flex min-h-14 items-center justify-center whitespace-nowrap rounded-full border-2 px-7 font-bold transition-colors duration-200 motion-reduce:transition-none ${className}`}
    >
      {children}
    </Link>
  )
}
