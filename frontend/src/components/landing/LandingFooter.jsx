import { Link } from 'react-router-dom'
import { AUTH_PATH, DEMO_PATH, SERVICES_ID, sectionLinks } from './sections'

const linkClass =
  'inline-flex min-h-11 items-center whitespace-nowrap font-medium text-charcoal decoration-marigold-shadow decoration-2 underline-offset-4 hover:underline'

const services = ['Lost & Found', 'Laundry', 'Food & Mess']

export default function LandingFooter() {
  return (
    <footer className="mx-auto max-w-7xl px-5 pb-8 pt-16 sm:px-8 lg:px-12 lg:pt-20">
      <div className="grid gap-12 md:grid-cols-[minmax(0,1fr)_auto_auto] md:gap-16 lg:gap-24">
        <div>
          <p className="text-6xl font-extrabold leading-none tracking-[-0.06em] text-charcoal lg:text-7xl">
            roomera<span className="text-marigold-shadow">.</span>
          </p>
          <p className="mt-5 max-w-sm leading-7 text-muted">
            Student accommodation and roommate finding, designed for college life.
          </p>
        </div>

        <nav aria-labelledby="footer-explore">
          <h2 id="footer-explore" className="mb-2 font-bold text-charcoal">Explore</h2>
          <ul>
            {sectionLinks.map(({ id, label }) => (
              <li key={id}><a href={`#${id}`} className={linkClass}>{label}</a></li>
            ))}
            <li><Link to={DEMO_PATH} className={linkClass}>Interactive demo</Link></li>
            <li><Link to={AUTH_PATH} className={linkClass}>Login</Link></li>
          </ul>
        </nav>

        <nav aria-labelledby="footer-services">
          <h2 id="footer-services" className="mb-2 font-bold text-charcoal">Planned services</h2>
          <ul>
            {services.map((service) => (
              <li key={service}><a href={`#${SERVICES_ID}`} className={linkClass}>{service}</a></li>
            ))}
          </ul>
        </nav>
      </div>

      <p className="mt-14 border-t border-roomera-border pt-6 text-sm text-muted">
        © {new Date().getFullYear()} Roomera
      </p>
    </footer>
  )
}
