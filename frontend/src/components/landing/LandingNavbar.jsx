import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { AUTH_PATH, DEMO_PATH, sectionLinks } from './sections'

function useScrolled(sentinelRef) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setScrolled(!entry.isIntersecting)
    })
    observer.observe(sentinelRef.current)

    return () => observer.disconnect()
  }, [sentinelRef])

  return scrolled
}

function useActiveSection() {
  const [active, setActive] = useState('')

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const { id } = entry.target
          setActive((current) => {
            if (entry.isIntersecting) return id
            return current === id ? '' : current
          })
        })
      },
      // A thin line just above the middle of the screen.
      { rootMargin: '-40% 0px -59% 0px' },
    )

    sectionLinks.forEach(({ id }) => {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    })

    return () => observer.disconnect()
  }, [])

  return active
}

const linkClass =
  'flex min-h-11 items-center whitespace-nowrap text-sm font-semibold text-charcoal decoration-marigold-shadow decoration-2 underline-offset-8 hover:underline aria-[current]:underline'

const menuLinkClass =
  'flex min-h-16 items-center border-b border-roomera-border text-2xl font-extrabold tracking-[-0.03em] text-charcoal last:border-b-0'

export default function LandingNavbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const sentinelRef = useRef(null)
  const menuButtonRef = useRef(null)
  const scrolled = useScrolled(sentinelRef)
  const active = useActiveSection()

  const closeMenu = () => setMenuOpen(false)

  function handleKeyDown(event) {
    if (event.key === 'Escape' && menuOpen) {
      closeMenu()
      menuButtonRef.current?.focus()
    }
  }

  function handleBlur(event) {
    // Close once keyboard focus moves on to the page behind the menu.
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
      closeMenu()
    }
  }

  const surface = menuOpen
    ? 'border-roomera-border bg-cream'
    : scrolled
      ? 'border-roomera-border bg-cream/95 shadow-[0_12px_40px_rgba(28,27,26,0.04)] supports-[backdrop-filter]:bg-cream/85 supports-[backdrop-filter]:backdrop-blur-lg'
      : 'border-transparent bg-cream/0'

  return (
    <>
      <div ref={sentinelRef} aria-hidden="true" className="absolute top-0 h-4 w-px" />

      <header
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-200 motion-reduce:transition-none ${surface}`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8 md:h-[72px] lg:px-12">
          <Link
            to="/"
            aria-label="Roomera, back to top"
            onClick={() => {
              closeMenu()
              window.scrollTo({ top: 0 })
            }}
            className="flex min-h-11 items-center text-[1.625rem] font-extrabold tracking-[-0.05em] text-charcoal"
          >
            roomera<span className="text-marigold-shadow">.</span>
          </Link>

          <div className="flex items-center gap-2 md:gap-6 lg:gap-8">
            <nav aria-label="Main" className="hidden items-center gap-6 md:flex lg:gap-8">
              {sectionLinks.map(({ id, label }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  aria-current={active === id ? 'true' : undefined}
                  className={linkClass}
                >
                  {label}
                </a>
              ))}
              <Link to={DEMO_PATH} className={linkClass}>Try the demo</Link>
            </nav>

            <Link
              to={AUTH_PATH}
              className="inline-flex min-h-11 items-center rounded-control bg-charcoal px-5 text-sm font-bold text-roomera-white transition-colors duration-200 hover:bg-muted motion-reduce:transition-none"
            >
              Login
            </Link>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="landing-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className="-mr-2 flex h-11 w-11 items-center justify-center rounded-control text-charcoal hover:bg-sand md:hidden"
            >
              {menuOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            id="landing-menu"
            aria-label="Main"
            className="border-t border-roomera-border bg-cream px-5 pb-6 pt-2 sm:px-8 md:hidden"
          >
            {sectionLinks.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={closeMenu}
                className={menuLinkClass}
              >
                {label}
              </a>
            ))}
            <Link to={DEMO_PATH} className={menuLinkClass}>Try the demo</Link>
          </nav>
        )}
      </header>
    </>
  )
}
