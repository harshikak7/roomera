
import { useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  Building2,
  ClipboardList,
  MessageCircle,
  ShieldCheck,
  Users,
} from 'lucide-react'

const sections = [
  {
    title: 'Student management',
    description: 'View student records and account information.',
    icon: Users,
    status: 'Coming later',
  },
  {
    title: 'Hostel management',
    description: 'Manage hostels, rooms, occupancy and allocations.',
    icon: Building2,
    status: 'Coming later',
  },
  {
    title: 'Chat moderation',
    description: 'Review reported messages and moderation activity.',
    icon: MessageCircle,
    status: 'UI available',
    route: '/admin/moderation',
  },
  {
    title: 'Requests and reports',
    description: 'Manage student requests and administrative records.',
    icon: ClipboardList,
    status: 'Coming later',
  },
]

export default function AdminDashboardPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1B1A]">
      <header className="border-b border-[#E8E2D9] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <p className="text-xl font-bold tracking-tight">roomera.</p>
            <p className="mt-0.5 text-xs text-[#77736D]">
              Administration workspace
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-[#E8E2D9] px-3 py-2">
            <ShieldCheck size={16} className="text-[#287A52]" />
            <span className="text-xs font-medium">Admin workspace</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-9">
          <p className="text-sm font-medium text-[#B18A00]">
            ROOMERA ADMINISTRATION
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Welcome to Roomera.
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[#77736D]">
            Manage your institution's roommate community, hostel operations
            and student safety from one place.
          </p>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          {[
            ['Student accounts', 'Management coming soon'],
            ['Hostel operations', 'Management coming soon'],
            ['Community safety', 'Moderation workspace'],
          ].map(([title, description]) => (
            <div
              key={title}
              className="rounded-xl border border-[#E8E2D9] bg-white p-5"
            >
              <p className="text-sm font-medium">{title}</p>
              <p className="mt-2 text-xs text-[#77736D]">{description}</p>
            </div>
          ))}
        </div>

        <div className="mb-4">
          <h2 className="text-lg font-semibold">Administration modules</h2>
          <p className="mt-1 text-sm text-[#77736D]">
            Choose an area to manage.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {sections.map((section) => {
            const Icon = section.icon
            const available = Boolean(section.route)

            return (
              <button
                key={section.title}
                type="button"
                disabled={!available}
                onClick={() => section.route && navigate(section.route)}
                className="group flex items-start gap-4 rounded-xl border border-[#E8E2D9] bg-white p-5 text-left transition hover:border-[#D9A800] hover:bg-[#FFFDF8] disabled:cursor-default"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F3E6D3]">
                  <Icon size={21} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-semibold">{section.title}</h3>
                    {available && (
                      <ArrowUpRight
                        size={17}
                        className="text-[#B18A00] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    )}
                  </div>

                  <p className="mt-1 text-sm leading-5 text-[#77736D]">
                    {section.description}
                  </p>

                  <span className="mt-3 inline-block rounded-full bg-[#FAF7F2] px-2.5 py-1 text-[11px] font-medium text-[#77736D]">
                    {section.status}
                  </span>
                </div>
              </button>
            )
          })}
        </div>

        <p className="mt-8 text-xs text-[#99948C]">
          Roomera administration · Initial interface
        </p>
      </main>
    </div>
  )
}
