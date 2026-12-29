import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Heart,
  LoaderCircle,
  Users,
} from 'lucide-react'

import { getMatches } from '../../services/matchService'

export default function MatchesPage() {
  const navigate = useNavigate()

  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadMatches() {
      try {
        const data = await getMatches()

        if (active) {
          setMatches(data.matches || [])
        }
      } catch (err) {
        if (active) setError(err.message)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadMatches()

    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoaderCircle className="animate-spin" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <p className="text-sm text-[#77736D]">Roomera connections</p>
        <h1 className="text-2xl font-semibold text-[#1C1B1A]">
          My Matches
        </h1>
        <p className="mt-1 text-sm text-[#77736D]">
          Students who mutually liked your profile.
        </p>
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {!matches.length && !error && (
        <div className="rounded-2xl border border-[#E8E2D9] bg-white p-10 text-center">
          <Heart className="mx-auto mb-3 text-[#D9A800]" size={32} />
          <h2 className="font-semibold">No matches yet</h2>
          <p className="mt-1 text-sm text-[#77736D]">
            Keep discovering students to find your roommate.
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {matches.map((match) => {
          const student = match.student

          return (
            <button
              key={match.id}
              onClick={() =>
                navigate(`/dashboard/matches/${match.id}`)
              }
              className="group rounded-2xl border border-[#E8E2D9] bg-white p-5 text-left transition hover:border-[#D9A800]"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#F3E6D3] text-lg font-semibold">
                  {student.full_name?.charAt(0)}
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold text-[#1C1B1A]">
                    {student.full_name}
                  </h2>
                  <p className="text-sm text-[#77736D]">
                    {student.course}
                  </p>
                  <p className="text-xs text-[#77736D]">
                    Year {student.academic_year}
                  </p>
                </div>

                <ArrowRight
                  size={18}
                  className="text-[#77736D] transition group-hover:translate-x-1"
                />
              </div>

              {student.bio && (
                <p className="mt-4 line-clamp-2 text-sm text-[#5E5C58]">
                  {student.bio}
                </p>
              )}

              <div className="mt-4 flex items-center gap-2 border-t border-[#E8E2D9] pt-3 text-sm font-medium text-[#5E5C58]">
                <Users size={16} />
                View compatibility
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}