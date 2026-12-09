import { useState } from 'react'
import { Link } from 'react-router-dom'

const serviceLinks = [
  {
    id: 'buy-sell',
    title: 'Buy & Sell',
    description: 'Discover pre-loved essentials from students.',
  },
  {
    id: 'books-notes',
    title: 'Books & Notes',
    description: 'Exchange books, notes and study material.',
  },
  {
    id: 'campus-services',
    title: 'Campus Services',
    description: 'Explore useful services around your campus.',
  },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(false)

  const closeMenus = () => {
    setMobileOpen(false)
    setServicesOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-roomera-border/70 bg-cream/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenus}
          className="text-[26px] font-extrabold tracking-[-1.5px] text-charcoal"
        >
          roomera<span className="text-marigold">.</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-9 lg:flex">
          <Link
            to="/about"
            onClick={closeMenus}
            className="text-sm font-medium text-muted transition hover:text-charcoal"
          >
            About
          </Link>

          <Link
            to="/demo"
            onClick={closeMenus}
            className="text-sm font-medium text-muted transition hover:text-charcoal"
          >
            How it works
          </Link>

          {/* Other Services Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setServicesOpen((prev) => !prev)}
              aria-expanded={servicesOpen}
              className="flex items-center gap-2 text-sm font-medium text-muted transition hover:text-charcoal"
            >
              Other Services
              <span
                className={`text-xs transition-transform duration-200 ${
                  servicesOpen ? 'rotate-180' : ''
                }`}
              >
                ↓
              </span>
            </button>

            {servicesOpen && (
              <div className="absolute left-1/2 top-full mt-5 w-[310px] -translate-x-1/2 rounded-2xl border border-roomera-border bg-white p-2 shadow-[0_16px_40px_rgba(28,27,26,0.10)]">
                <div className="px-3 pb-2 pt-3">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-muted">
                    More around campus
                  </p>
                </div>

                {serviceLinks.map((service) => (
                  <Link
                    key={service.id}
                    to={{ pathname: '/', hash: '#campus-services' }}
                    state={{ activeService: service.id }}
                    onClick={closeMenus}
                    className="block rounded-xl px-3 py-3 transition hover:bg-cream"
                  >
                    <p className="text-sm font-semibold text-charcoal">
                      {service.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      {service.description}
                    </p>
                  </Link>
                ))}

                <div className="px-3 pb-2 pt-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#B18A38]">
                    More student services coming soon
                  </span>
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Desktop CTA */}
        <div className="hidden lg:block">
          <Link
            to="/auth"
            onClick={closeMenus}
            className="inline-flex items-center gap-2 rounded-full bg-marigold px-6 py-3 text-sm font-bold text-charcoal shadow-[0_3px_0_#D9A800] transition hover:-translate-y-0.5 hover:bg-marigold-hover hover:shadow-[0_4px_0_#D9A800]"
          >
            Find your roomie
            <span>↗</span>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-roomera-border text-xl text-charcoal transition hover:bg-white lg:hidden"
        >
          {mobileOpen ? '×' : '☰'}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <div className="border-t border-roomera-border bg-cream px-5 pb-6 pt-4 lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col">
            <Link
              to="/about"
              onClick={closeMenus}
              className="border-b border-roomera-border py-4 text-sm font-medium text-charcoal"
            >
              About
            </Link>

            <Link
              to="/demo"
              onClick={closeMenus}
              className="border-b border-roomera-border py-4 text-sm font-medium text-charcoal"
            >
              How it works
            </Link>

            <button
              type="button"
              onClick={() => setServicesOpen((prev) => !prev)}
              aria-expanded={servicesOpen}
              className="flex items-center justify-between border-b border-roomera-border py-4 text-left text-sm font-medium text-charcoal"
            >
              Other Services
              <span
                className={`text-xs transition-transform duration-200 ${
                  servicesOpen ? 'rotate-180' : ''
                }`}
              >
                ↓
              </span>
            </button>

            {servicesOpen && (
              <div className="my-2 rounded-xl border border-roomera-border bg-white p-2">
                {serviceLinks.map((service) => (
                  <Link
                    key={service.id}
                    to={{ pathname: '/', hash: '#campus-services' }}
                    state={{ activeService: service.id }}
                    onClick={closeMenus}
                    className="block rounded-lg px-3 py-3 hover:bg-cream"
                  >
                    <p className="text-sm font-semibold text-charcoal">
                      {service.title}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {service.description}
                    </p>
                  </Link>
                ))}
              </div>
            )}

            <Link
              to="/auth"
              onClick={closeMenus}
              className="mt-5 flex items-center justify-center gap-2 rounded-full bg-marigold px-6 py-4 text-sm font-bold text-charcoal shadow-[0_3px_0_#D9A800]"
            >
              Find your roomie ↗
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}