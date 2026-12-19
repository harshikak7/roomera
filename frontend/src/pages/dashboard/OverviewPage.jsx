
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getOnboardingStatus } from '../../services/authService'
import { useAuth } from '../../context/useAuth'

function ProgressStep({ complete, number, title, description }) {
  return (
    <div className="flex items-start gap-3">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
          complete
            ? 'bg-roomera-success/10 text-roomera-success'
            : 'bg-cream text-muted'
        }`}
      >
        {complete ? '✓' : number}
      </div>

      <div className="pt-0.5">
        <p className="text-sm font-bold text-charcoal">{title}</p>
        <p className="mt-1 text-xs leading-5 text-muted">{description}</p>
      </div>
    </div>
  )
}

function ActionCard({ icon, title, description, to, action }) {
  return (
    <Link
      to={to}
      className="group flex flex-col rounded-card border border-roomera-border bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg"
    >
      <span className="text-2xl">{icon}</span>
      <h3 className="mt-4 text-sm font-extrabold text-charcoal">{title}</h3>
      <p className="mt-2 flex-1 text-xs leading-6 text-muted">{description}</p>
      <span className="mt-4 text-xs font-bold text-charcoal group-hover:text-marigold-shadow">
        {action} →
      </span>
    </Link>
  )
}

export default function OverviewPage() {
  const { student } = useAuth()
  const [onboarding, setOnboarding] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadStatus() {
      try {
        const data = await getOnboardingStatus()
        if (active) setOnboarding(data)
      } catch (err) {
        if (active) setError(err.message || 'Unable to load your progress.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadStatus()

    return () => {
      active = false
    }
  }, [])

  const profileComplete = Boolean(onboarding?.profile_complete)
  const preferencesComplete = Boolean(onboarding?.preferences_complete)
  const answersComplete = Boolean(onboarding?.answers_complete)
  const onboardingComplete = Boolean(onboarding?.onboarding_complete)

  const completedSteps = [
    profileComplete,
    preferencesComplete,
    answersComplete,
  ].filter(Boolean).length

  const progress = Math.round((completedSteps / 3) * 100)

  const firstName = student?.full_name?.trim().split(' ')[0] || 'there'

  return (
    <div className="space-y-8">
      <section>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-marigold-shadow">
          YOUR ROOMERA SPACE
        </p>

        <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.05em] text-charcoal sm:text-4xl">
          Hey, {firstName}! <span className="text-marigold-shadow">✳</span>
        </h2>

        <p className="mt-2 text-sm leading-6 text-muted">
          {onboardingComplete
            ? 'Your roommate journey is taking shape. Here is what is happening in your space.'
            : 'Welcome to Roomera. Let’s get your roommate journey started.'}
        </p>
      </section>

      {loading ? (
        <div className="rounded-card border border-roomera-border bg-white p-8 text-sm text-muted">
          Loading your dashboard...
        </div>
      ) : error ? (
        <div className="rounded-card border border-roomera-error/20 bg-roomera-error/5 p-5 text-sm text-roomera-error">
          {error}
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="ml-2 font-bold underline"
          >
            Try again
          </button>
        </div>
      ) : !onboardingComplete ? (
        <>
          <section className="overflow-hidden rounded-card border border-marigold-shadow/30 bg-white shadow-[0_12px_40px_rgba(28,27,26,0.04)]">
            <div className="grid gap-7 p-6 sm:p-8 lg:grid-cols-[1fr_0.8fr] lg:gap-12">
              <div className="flex flex-col justify-center">
                <span className="w-fit rounded-full bg-marigold/20 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-charcoal">
                  Your first steps
                </span>

                <h3 className="mt-5 max-w-md text-2xl font-extrabold leading-tight tracking-tight text-charcoal sm:text-3xl">
                  Let’s find someone who lives like you.
                </h3>

                <p className="mt-3 max-w-md text-sm leading-6 text-muted">
                  Complete your profile and share your lifestyle preferences.
                  We’ll use them to help you discover compatible roommates.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <span className="text-sm font-extrabold text-charcoal">
                    {progress}% completed
                  </span>
                  <span className="text-xs text-muted">
                    {completedSteps} of 3 steps completed
                  </span>
                </div>

                <div className="mt-3 h-2 w-full max-w-sm overflow-hidden rounded-full bg-sand">
                  <div
                    className="h-full rounded-full bg-marigold-shadow transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <Link
                  to={profileComplete ? '/dashboard/profile' : '/dashboard/profile'}
                  className="mt-7 inline-flex w-fit items-center gap-3 rounded-full bg-marigold px-6 py-3.5 text-sm font-extrabold text-charcoal shadow-[0_3px_0_var(--color-marigold-shadow)] transition hover:-translate-y-0.5 hover:bg-marigold-hover"
                >
                  {profileComplete ? 'Continue your setup' : 'Complete your profile'}
                  <span>→</span>
                </Link>
              </div>

              <div className="rounded-card bg-cream p-5 sm:p-6">
                <div className="mb-5 flex items-center justify-between">
                  <p className="text-sm font-extrabold text-charcoal">
                    Your setup checklist
                  </p>
                  <span className="text-xs font-bold text-muted">
                    {completedSteps}/3
                  </span>
                </div>

                <div className="space-y-5">
                  <ProgressStep
                    complete={profileComplete}
                    number="01"
                    title="Complete your profile"
                    description="Add your bio and introduce yourself."
                  />
                  <div className="ml-4 h-3 border-l border-dashed border-roomera-border" />
                  <ProgressStep
                    complete={preferencesComplete}
                    number="02"
                    title="Set your preferences"
                    description="Tell us what matters to you in a shared space."
                  />
                  <div className="ml-4 h-3 border-l border-dashed border-roomera-border" />
                  <ProgressStep
                    complete={answersComplete}
                    number="03"
                    title="Take your lifestyle quiz"
                    description="Answer a few questions about your daily habits."
                  />
                </div>
              </div>
            </div>
          </section>

          <section>
            <div className="mb-4">
              <h3 className="text-lg font-extrabold text-charcoal">
                Explore your Roomera space
              </h3>
              <p className="mt-1 text-xs text-muted">
                You can explore these sections while completing your setup.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <ActionCard
                icon="♡"
                title="Discover Roommates"
                description="Find out how Roomera helps you connect with compatible people."
                to="/dashboard/discover"
                action="Explore"
              />
              <ActionCard
                icon="✳"
                title="My Hostel"
                description="Your room and allocation information will appear here when available."
                to="/dashboard/hostel"
                action="View details"
              />
              <ActionCard
                icon="⚙"
                title="Account Settings"
                description="Manage your account and personal settings."
                to="/dashboard/settings"
                action="Open settings"
              />
            </div>
          </section>
        </>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-card border border-roomera-border bg-white p-5">
              <p className="text-xs font-semibold text-muted">PROFILE STATUS</p>
              <p className="mt-3 text-xl font-extrabold text-roomera-success">
                Completed
              </p>
              <Link to="/dashboard/profile" className="mt-3 inline-block text-xs font-bold text-charcoal">
                View profile →
              </Link>
            </div>

            <div className="rounded-card border border-roomera-border bg-white p-5">
              <p className="text-xs font-semibold text-muted">LIFESTYLE QUIZ</p>
              <p className="mt-3 text-xl font-extrabold text-charcoal">
                Completed
              </p>
              <p className="mt-3 text-xs text-muted">Your preferences are saved.</p>
            </div>

            <div className="rounded-card border border-roomera-border bg-white p-5">
              <p className="text-xs font-semibold text-muted">NEXT STEP</p>
              <p className="mt-3 text-xl font-extrabold text-charcoal">
                Discover roomies
              </p>
              <Link to="/dashboard/discover" className="mt-3 inline-block text-xs font-bold text-charcoal">
                Find roommates →
              </Link>
            </div>
          </section>

          <section>
            <h3 className="mb-4 text-lg font-extrabold text-charcoal">
              Make yourself at home
            </h3>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <ActionCard
                icon="⌕"
                title="Discover Roommates"
                description="Explore compatible students and find your potential roommate."
                to="/dashboard/discover"
                action="Start discovering"
              />
              <ActionCard
                icon="♡"
                title="My Matches"
                description="Keep track of your connections and roommate confirmations."
                to="/dashboard/matches"
                action="View matches"
              />
              <ActionCard
                icon="▤"
                title="Chats"
                description="Continue conversations with your connections."
                to="/dashboard/chats"
                action="Open chats"
              />
            </div>
          </section>
        </>
      )}

      <section className="rounded-card border border-roomera-border bg-white p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-extrabold text-charcoal">
              Need a little help?
            </p>
            <p className="mt-1 text-xs leading-5 text-muted">
              Your Roomera dashboard will keep your roommate journey and hostel information together.
            </p>
          </div>
          <Link
            to="/dashboard/settings"
            className="text-xs font-bold text-charcoal underline decoration-marigold-shadow underline-offset-4"
          >
            Account settings →
          </Link>
        </div>
      </section>
    </div>
  )
}
