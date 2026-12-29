
import { NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../../context/useAuth'
const groups = [
  {
    title: 'MAIN MENU',
    items: [
      { label: 'Overview', path: '/dashboard', icon: '⌂', end: true },
      { label: 'My Profile', path: '/dashboard/profile', icon: '○' },
      { label: 'Discover Roommates', path: '/dashboard/discover', icon: '⌕' },
      { label: 'My Matches', path: '/dashboard/matches', icon: '♡' },
      { label: 'Chats', path: '/dashboard/chats', icon: '▤' },
      { label: 'Complete Profile', path: '/dashboard/onboarding', icon: '✎' },
    ],
  },
  {
    title: 'MY HOSTEL',
    items: [
      { label: 'Room & Allocation', path: '/dashboard/hostel', icon: '⌂' },
      { label: 'My Services', path: '/dashboard/services', icon: '✳' },
      { label: 'Payments & Billing', path: '/dashboard/payments', icon: '₹' },
      { label: 'Maintenance', path: '/dashboard/maintenance', icon: '⚒' },
      { label: 'Visits & Leave', path: '/dashboard/visits-leave', icon: '↗' },
      { label: 'Announcements', path: '/dashboard/announcements', icon: '◉' },
    ],
  },
]

export default function Sidebar({ mobileOpen, onClose }) {
  const { logout, student } = useAuth()
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleLogout() {
    if (loggingOut) return
    setLoggingOut(true)

    try {
      await logout()
      navigate('/auth', { replace: true })
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-charcoal/30 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-roomera-border bg-roomera-white transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[78px] items-center justify-between border-b border-roomera-border px-7">
          <NavLink to="/dashboard" className="text-[27px] font-extrabold tracking-[-1.5px] text-charcoal">
            roomera<span className="text-marigold-shadow">.</span>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            className="text-2xl text-muted lg:hidden"
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-7">
          {groups.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-extrabold tracking-[0.16em] text-muted/70">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.end}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold transition ${
                        isActive
                          ? 'bg-marigold/20 text-charcoal'
                          : 'text-muted hover:bg-cream hover:text-charcoal'
                      }`
                    }
                  >
                    <span className="flex h-6 w-6 items-center justify-center text-lg">
                      {item.icon}
                    </span>
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-roomera-border p-4">
          <NavLink
            to="/dashboard/settings"
            onClick={onClose}
            className={({ isActive }) =>
              `mb-3 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${
                isActive ? 'bg-marigold/20 text-charcoal' : 'text-muted hover:bg-cream'
              }`
            }
          >
            <span className="text-lg">⚙</span>
            Settings
          </NavLink>

          <div className="flex items-center gap-3 rounded-xl bg-cream p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sand text-sm font-bold text-charcoal">
              {student?.full_name?.charAt(0)?.toUpperCase() || 'S'}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-charcoal">
                {student?.full_name || 'Student'}
              </p>
              <p className="truncate text-[10px] text-muted">
                {student?.student_code || 'Roomera student'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              title="Logout"
              className="text-lg text-muted hover:text-roomera-error disabled:opacity-50"
            >
              ↗
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
