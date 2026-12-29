import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  LoaderCircle,
  MinusCircle,
} from 'lucide-react'

import { getMatchDetails } from '../../services/matchService'
import { openChat } from '../../services/chatService'

export default function MatchDetailsPage() {
  const { matchId } = useParams()
  const navigate = useNavigate()

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [opening, setOpening] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    getMatchDetails(matchId)
      .then((result) => {
        if (active) setData(result)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [matchId])

  async function handleChat() {
    if (!data?.student?.id) return

    try {
      setOpening(true)
      await openChat(data.student.id)
      navigate(`/dashboard/chats/${data.student.id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setOpening(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoaderCircle className="animate-spin" />
      </div>
    )
  }

  if (!data) {
    return (
      <div className="rounded-xl border border-[#E8E2D9] bg-white p-6">
        {error || 'Match not found.'}
      </div>
    )
  }

  const student = data.student
  const comparison = data.comparison || {}

  function ComparisonRow({ item }) {
    return (
      <div className="grid gap-3 border-b border-[#E8E2D9] py-4 last:border-0 sm:grid-cols-[1fr_1fr_1fr]">
        <p className="text-sm font-medium text-[#1C1B1A]">
          {item.label}
        </p>

        <div>
          <p className="mb-1 text-xs text-[#77736D]">You</p>
          <p className="text-sm text-[#1C1B1A]">
            {item.my_answer}
          </p>
        </div>

        <div>
          <p className="mb-1 text-xs text-[#77736D]">
            {student.full_name}
          </p>
          <p className="flex items-center gap-2 text-sm text-[#1C1B1A]">
            {item.their_answer}
            {item.same ? (
              <CheckCircle2 size={16} className="shrink-0 text-green-700" />
            ) : (
              <MinusCircle size={16} className="shrink-0 text-[#A18B63]" />
            )}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <button
        onClick={() => navigate('/dashboard/matches')}
        className="flex items-center gap-2 text-sm text-[#5E5C58]"
      >
        <ArrowLeft size={17} />
        Back to matches
      </button>

      <section className="rounded-2xl border border-[#E8E2D9] bg-white p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#F3E6D3] text-2xl font-semibold">
            {student.full_name?.charAt(0)}
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-semibold text-[#1C1B1A]">
              {student.full_name}
            </h1>

            <p className="text-sm text-[#77736D]">
              {student.course} · Year {student.academic_year}
            </p>

            {student.bio && (
              <p className="mt-2 text-sm text-[#5E5C58]">
                {student.bio}
              </p>
            )}

            {student.interests && (
              <p className="mt-2 text-sm text-[#5E5C58]">
                Interests: {student.interests}
              </p>
            )}
          </div>

          <div className="rounded-xl bg-[#FAF7F2] px-5 py-4 text-center">
            <p className="text-3xl font-semibold text-[#1C1B1A]">
              {data.compatibility_score ?? '—'}%
            </p>
            <p className="text-xs text-[#77736D]">
              {data.compatibility_label || 'Compatibility'}
            </p>
          </div>
        </div>

        <button
          disabled={opening}
          onClick={handleChat}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1C1B1A] px-5 py-3 font-medium text-white transition hover:bg-[#393734] disabled:opacity-60 sm:w-auto"
        >
          {opening ? (
            <LoaderCircle className="animate-spin" size={18} />
          ) : (
            <MessageCircle size={18} />
          )}
          Chat now
        </button>

        {error && (
          <p className="mt-3 text-sm text-red-600">{error}</p>
        )}
      </section>

      {data.compatibility_reasons?.length > 0 && (
        <section className="rounded-2xl border border-[#E8E2D9] bg-white p-6">
          <h2 className="font-semibold text-[#1C1B1A]">
            Why you're compatible
          </h2>

          <div className="mt-4 space-y-3">
            {data.compatibility_reasons.map((reason, index) => (
              <div key={index} className="flex gap-3 text-sm">
                <CheckCircle2
                  size={18}
                  className="shrink-0 text-green-700"
                />
                <p className="text-[#5E5C58]">{reason}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-[#E8E2D9] bg-white p-6">
        <h2 className="font-semibold text-[#1C1B1A]">
          Lifestyle compatibility
        </h2>

        <p className="mt-1 text-sm text-[#77736D]">
          A side-by-side comparison of the answers you both provided.
        </p>

        {comparison.questions?.length ? (
          <div className="mt-4">
            {comparison.questions.map((item) => (
              <ComparisonRow key={item.key} item={item} />
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-[#77736D]">
            No questionnaire comparison is available.
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-[#E8E2D9] bg-white p-6">
        <h2 className="font-semibold text-[#1C1B1A]">
          Room preferences
        </h2>

        {comparison.preferences?.length ? (
          <div className="mt-4">
            {comparison.preferences.map((item, index) => (
              <ComparisonRow key={index} item={item} />
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-[#77736D]">
            No preference comparison is available.
          </p>
        )}
      </section>
    </div>
  )
}