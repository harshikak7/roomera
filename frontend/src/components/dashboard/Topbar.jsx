
import { useLocation } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'

const pageNames = {
  '/dashboard': 'Overview',
  '/dashboard/profile': 'My Profile',
  '/dashboard/discover': 'Discover Roommates',
  '/dashboard/matches': 'My Matches',
  '/dashboard/chats': 'Chats',
  '/dashboard/hostel': 'Room & Allocation',
  '/dashboard/services': 'My Services',
  '/dashboard/payments': 'Payments & Billing',
  '/dashboard/maintenance': 'Maintenance',
  '/dashboard/visits-leave': 'Visits & Leave',
  '/dashboard/onboarding': 'Complete Profile',
  '/dashboard/announcements': 'Announcements',
  '/dashboard/settings': 'Settings',
}

export default function Topbar({ onMenuClick }) {
  const location = useLocation()
  const { student } = useAuth()

  const title = pageNames[location.pathname] || 'Dashboard'

  return (
    <header className="sticky top-0 z-30 flex h-[78px] items-center justify-between border-b border-roomera-border bg-cream/95 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-roomera-border bg-white text-xl text-charcoal lg:hidden"
          aria-label="Open menu"
        >
          ☰
        </button>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted">
            ROOMERA / STUDENT PORTAL
          </p>
          <h1 className="mt-1 text-lg font-extrabold tracking-tight text-charcoal">
            {title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-full border border-roomera-border bg-white text-lg text-charcoal"
        >
          ♧
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-marigold-shadow" />
        </button>

        <div className="hidden text-right sm:block">
          <p className="text-xs font-bold text-charcoal">
            {student?.full_name || 'Student'}
          </p>
          <p className="text-[10px] text-muted">Student account</p>
        </div>
      </div>
    </header>
  )
}
