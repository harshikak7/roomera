
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Search,
  Users,
  UserRound,
  Heart,
  X,
  RefreshCw,
  LayoutGrid,
  Layers,
  ArrowRight,
  Sparkles,
  Leaf,
  BookOpen,
  Music2,
  Coffee,
  Headphones,
  BadgeCheck,
  SkipForward,
} from 'lucide-react'

import {
  getRoommateCandidates,
  submitRoommateInteraction,
} from '../../services/discoverService'

const PAGE_SIZE = 12

const avatarOptions = {
  minimal: Sparkles,
  nature: Leaf,
  reader: BookOpen,
  music: Music2,
  coffee: Coffee,
  chill: Headphones,
}

function getInitials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2)
    .map((part) => part[0]?.toUpperCase()).join('') || 'S'
}

function StudentAvatar({ candidate, size = 'normal' }) {
  const Icon = avatarOptions[candidate.avatar_key] || UserRound

  return (
    <div className={`flex shrink-0 items-center justify-center rounded-xl bg-[#F3E6D3] text-[#80652F] ${
      size === 'large' ? 'h-16 w-16' : 'h-12 w-12'
    }`}>
      <span className="text-base font-bold">
        {getInitials(candidate.full_name)}
      </span>
      <span className="sr-only"><Icon /></span>
    </div>
  )
}

function ProfileBadge({ isDemo }) {
  return isDemo ? (
    <span className="inline-flex items-center gap-1 rounded-md border border-[#E9D9B7] bg-[#FBF5E8] px-2 py-1 text-[10px] font-bold text-[#87651F]">
      <Sparkles size={11} />
      DEMO
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-md border border-[#D5E7D9] bg-[#F0F7F1] px-2 py-1 text-[10px] font-bold text-[#287A52]">
      <BadgeCheck size={11} />
      STUDENT
    </span>
  )
}

function Compatibility({ candidate }) {
  const score = candidate.compatibility_score

  return (
    <div className="rounded-lg border border-[#EEE8DD] bg-[#FCFAF6] p-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#999187]">
            Lifestyle compatibility
          </p>
          <p className="mt-1 text-xs font-semibold text-charcoal">
            {candidate.compatibility_label || 'Compatibility'}
          </p>
        </div>
        <span className="text-xl font-extrabold tabular-nums text-[#9A7600]">
          {score ?? '—'}{score !== null && score !== undefined ? '%' : ''}
        </span>
      </div>

      {candidate.compatibility_reasons?.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {candidate.compatibility_reasons.slice(0, 3).map((reason) => (
            <span
              key={reason}
              className="rounded-md border border-[#E8E2D9] bg-white px-2 py-1 text-[10px] text-[#68635B]"
            >
              {reason}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function StudentCard({ candidate, onAction, onSkip, busyId, compact = false }) {
  const isDemo = Boolean(candidate.is_demo)
  const isBusy = busyId === candidate.id

  return (
    <article className="flex h-full flex-col rounded-xl border border-[#E8E2D9] bg-white p-4 transition-colors hover:border-[#D4C6A7]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <StudentAvatar candidate={candidate} size={compact ? 'normal' : 'large'} />
          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-charcoal">
              {candidate.full_name}
            </h3>
            <p className="mt-1 text-[11px] text-[#777168]">
              {candidate.course || 'Course not specified'}
              {candidate.academic_year
                ? ` · Year ${candidate.academic_year}`
                : ''}
            </p>
          </div>
        </div>
        <ProfileBadge isDemo={isDemo} />
      </div>

      <div className="my-4 border-t border-[#F0ECE5]" />

      <div className="flex-1">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#999187]">
          About
        </p>
        <p className={`mt-1.5 text-xs leading-5 text-[#68635B] ${
          compact ? 'line-clamp-2 min-h-10' : 'line-clamp-3 min-h-[60px]'
        }`}>
          {candidate.bio || 'No introduction added yet.'}
        </p>

        {candidate.interests && (
          <div className="mt-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#999187]">
              Interests
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {candidate.interests.split(',').slice(0, 4).map((interest) => (
                <span
                  key={interest.trim()}
                  className="rounded-md bg-[#F7F4EE] px-2 py-1 text-[10px] text-[#68635B]"
                >
                  {interest.trim()}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-4">
        <Compatibility candidate={candidate} />
      </div>

      {isDemo ? (
        <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-[#FBF5E8] px-3 py-2.5">
          <p className="text-[10px] leading-4 text-[#80652F]">
            Sample profile · Preview only
          </p>
          <button
            type="button"
            onClick={() => onSkip(candidate)}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#80652F] hover:text-charcoal"
          >
            Next <SkipForward size={13} />
          </button>
        </div>
      ) : (
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onAction(candidate, 'pass')}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#E8E2D9] py-2.5 text-xs font-semibold text-[#777168] hover:bg-[#F8F5F0] disabled:opacity-50"
          >
            <X size={14} /> Pass
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onAction(candidate, 'like')}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-charcoal py-2.5 text-xs font-semibold text-white hover:bg-[#38352F] disabled:opacity-50"
          >
            <Heart size={14} /> Like
          </button>
        </div>
      )}
    </article>
  )
}

function LoadingState() {
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {[1, 2, 3].map((item) => (
        <div key={item} className="animate-pulse rounded-xl border border-[#E8E2D9] bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-[#EEE8DD]" />
            <div className="space-y-2">
              <div className="h-3 w-28 rounded bg-[#EEE8DD]" />
              <div className="h-2 w-20 rounded bg-[#F3F0EA]" />
            </div>
          </div>
          <div className="mt-5 h-16 rounded-lg bg-[#F8F5F0]" />
          <div className="mt-3 h-20 rounded-lg bg-[#F8F5F0]" />
        </div>
      ))}
    </div>
  )
}

export default function DiscoverPage() {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [candidates, setCandidates] = useState([])
  const [total, setTotal] = useState(0)
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [view, setView] = useState('swipe')
  const [matchNotice, setMatchNotice] = useState('')

  const requestId = useRef(0)
  const offsetRef = useRef(0)

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 350)
    return () => clearTimeout(timer)
  }, [searchInput])

  const loadCandidates = useCallback(async (reset = false) => {
    const request = ++requestId.current

    if (reset) {
      setLoading(true)
      setCandidates([])
      setTotal(0)
      setHasMore(false)
      offsetRef.current = 0
      setOffset(0)
      setError('')
    } else {
      setLoadingMore(true)
    }

    try {
      const nextOffset = reset ? 0 : offsetRef.current + PAGE_SIZE

      const data = await getRoommateCandidates({
        search,
        limit: PAGE_SIZE,
        offset: nextOffset,
      })

      if (request !== requestId.current) return

      const incoming = data.candidates || []

      setCandidates((current) => (
        reset ? incoming : [...current, ...incoming]
      ))
      offsetRef.current = nextOffset
      setOffset(nextOffset)
      setTotal(data.total || 0)
      setHasMore(Boolean(data.has_more))
      setError('')
    } catch (err) {
      if (request !== requestId.current) return
      setError(err.message || 'Unable to load roommate suggestions.')
    } finally {
      if (request === requestId.current) {
        setLoading(false)
        setLoadingMore(false)
      }
    }
  }, [search])

  useEffect(() => {
    loadCandidates(true)
  }, [loadCandidates])

  async function handleAction(candidate, action) {
    if (!candidate || candidate.is_demo || busyId !== null) return

    setBusyId(candidate.id)
    setActionError('')
    setMatchNotice('')

    try {
      const result = await submitRoommateInteraction({
        targetStudentId: candidate.id,
        action,
      })

      setCandidates((current) =>
        current.filter((item) => item.id !== candidate.id),
      )

      if (result.matched) {
        setMatchNotice(`It's a match! You and ${candidate.full_name} liked each other.`)
      }
    } catch (err) {
      setActionError(err.message || 'Could not save your response.')
    } finally {
      setBusyId(null)
    }
  }

  function skipDemo(candidate) {
    setCandidates((current) =>
      current.filter((item) => item.id !== candidate.id),
    )
  }

  const currentCandidate = candidates[0]
  const realCount = candidates.filter((item) => !item.is_demo).length
  const demoCount = candidates.filter((item) => item.is_demo).length

  return (
    <div className="mx-auto max-w-[1200px] space-y-5 pb-8">
      <section className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A17C00]">
            FIND YOUR ROOMMATE
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-charcoal">
            Discover roommates
          </h1>
          <p className="mt-1.5 text-sm text-[#777168]">
            Find someone whose everyday habits fit yours.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-[#E8E2D9] bg-white px-3 py-2">
          <Users size={15} className="text-[#8B6B32]" />
          <span className="text-xs font-semibold text-charcoal">
            {loading ? 'Loading...' : `${total} profiles`}
          </span>
        </div>
      </section>

      <section className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#999187]" />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by name or course..."
            className="w-full rounded-lg border border-[#E8E2D9] bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#B28A00]"
          />
        </div>

        <div className="flex rounded-lg border border-[#E8E2D9] bg-white p-1">
          <button
            type="button"
            onClick={() => setView('swipe')}
            className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold ${
              view === 'swipe' ? 'bg-charcoal text-white' : 'text-[#777168] hover:bg-[#F8F5F0]'
            }`}
          >
            <Layers size={14} /> Swipe
          </button>
          <button
            type="button"
            onClick={() => setView('grid')}
            className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold ${
              view === 'grid' ? 'bg-charcoal text-white' : 'text-[#777168] hover:bg-[#F8F5F0]'
            }`}
          >
            <LayoutGrid size={14} /> Grid
          </button>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        <span className="rounded-md border border-[#D5E7D9] bg-[#F0F7F1] px-2.5 py-1.5 font-semibold text-[#287A52]">
          {realCount} real profiles
        </span>
        <span className="rounded-md border border-[#E9D9B7] bg-[#FBF5E8] px-2.5 py-1.5 font-semibold text-[#87651F]">
          {demoCount} sample profiles
        </span>
        <span className="text-[#999187]">
          Same-gender · 50% minimum for real matches
        </span>
      </div>

      {matchNotice && (
        <div className="rounded-lg border border-[#CFE3D4] bg-[#F0F7F1] px-4 py-3 text-sm font-semibold text-[#286442]">
          {matchNotice}
        </div>
      )}

      {actionError && (
        <div className="rounded-lg border border-[#EBCBC7] bg-white px-4 py-3 text-xs text-[#B33A32]">
          {actionError}
        </div>
      )}

      {loading ? (
        <LoadingState />
      ) : error ? (
        <div className="rounded-xl border border-[#EBCBC7] bg-white p-8 text-center">
          <p className="text-sm font-semibold text-[#B33A32]">{error}</p>
          <button
            type="button"
            onClick={() => loadCandidates(true)}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-charcoal px-4 py-2.5 text-xs font-semibold text-white"
          >
            <RefreshCw size={13} /> Try again
          </button>
        </div>
      ) : candidates.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D9D1C5] bg-white px-5 py-12 text-center">
          <UserRound size={25} className="mx-auto text-[#A18A60]" />
          <h3 className="mt-3 text-sm font-bold text-charcoal">
            No more profiles to show
          </h3>
          <p className="mt-1 text-xs text-[#777168]">
            Try another search or refresh your suggestions.
          </p>
          <button
            type="button"
            onClick={() => loadCandidates(true)}
            className="mt-4 rounded-lg bg-charcoal px-4 py-2.5 text-xs font-semibold text-white"
          >
            Refresh suggestions
          </button>
        </div>
      ) : view === 'swipe' ? (
        <section className="mx-auto max-w-[520px]">
          <div className="mb-3 flex items-center justify-between text-xs text-[#777168]">
            <span>Profile {total - candidates.length + 1} of {total}</span>
            <span>{currentCandidate?.is_demo ? 'Preview profile' : 'Real student'}</span>
          </div>

          {currentCandidate && (
            <StudentCard
              candidate={currentCandidate}
              onAction={handleAction}
              onSkip={skipDemo}
              busyId={busyId}
            />
          )}

          {currentCandidate && !currentCandidate.is_demo && (
            <p className="mt-3 text-center text-[10px] text-[#999187]">
              Like or pass to move to the next profile.
            </p>
          )}
        </section>
      ) : (
        <section>
          <div className="mb-3 flex items-center justify-between text-xs text-[#777168]">
            <span>{candidates.length} profiles loaded</span>
            <span>Real students and sample profiles</span>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {candidates.map((candidate) => (
              <StudentCard
                key={candidate.id}
                candidate={candidate}
                onAction={handleAction}
                onSkip={skipDemo}
                busyId={busyId}
                compact
              />
            ))}
          </div>
        </section>
      )}

      {hasMore && (
        <div className="pt-2 text-center">
          <button
            type="button"
            disabled={loadingMore}
            onClick={() => loadCandidates(false)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E8E2D9] bg-white px-4 py-2.5 text-xs font-semibold text-charcoal hover:bg-[#F8F5F0] disabled:opacity-50"
          >
            {loadingMore ? 'Loading...' : 'Load more profiles'}
            <ArrowRight size={14} />
          </button>
        </div>
      )}
    </div>
  )
}
