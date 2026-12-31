import { useEffect } from 'react'
import DemoSection from '../components/landing/DemoSection'
import HeroSection from '../components/landing/HeroSection'
import LandingCTASection from '../components/landing/LandingCTASection'
import LandingFooter from '../components/landing/LandingFooter'
import LandingNavbar from '../components/landing/LandingNavbar'
import RoommateIntroSection from '../components/landing/RoommateIntroSection'
import StudentServicesSection from '../components/landing/StudentServicesSection'
import '../components/landing/landing.css'

export default function LandingPage() {
  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Roomera: find a roommate who fits your lifestyle'

    // Router links from other pages (such as /demo) do not scroll to a hash.
    const { hash } = window.location
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()

    return () => {
      document.title = previousTitle
    }
  }, [])

  return (
    <div className="landing relative bg-cream text-charcoal">
      <a
        href="#main"
        className="fixed left-5 top-3 z-[60] -translate-y-24 rounded-control bg-charcoal px-5 py-3 font-bold text-roomera-white focus:translate-y-0"
      >
        Skip to main content
      </a>
      <LandingNavbar />
      <main id="main" tabIndex={-1} className="outline-none">
        <HeroSection />
        <RoommateIntroSection />
        <DemoSection />
        <StudentServicesSection />
        <LandingCTASection />
      </main>
      <LandingFooter />
    </div>
  )
}
