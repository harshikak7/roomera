
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  LoaderCircle,
} from 'lucide-react'

import { useAuth } from '../../context/useAuth'
import {
  getMyStudentData,
  saveMyProfile,
  saveMyPreferences,
  saveMyAnswers,
  getOnboardingStatus,
} from '../../services/onboardingService'

const questions = [
  {
    key: 'sleep_schedule',
    category: 'Daily rhythm',
    title: 'When does your day usually wind down?',
    description: 'Think about your normal college week.',
    options: [
      { value: 'early_riser', label: 'Early to bed, early to rise', detail: 'Usually asleep by 10–11 PM and up early.' },
      { value: 'regular_schedule', label: 'A fairly regular routine', detail: 'Usually sleep around 11 PM–12 AM.' },
      { value: 'late_sleeper', label: 'Definitely a night owl', detail: 'Often awake past 1 AM and start late.' },
      { value: 'variable_schedule', label: 'My timings keep changing', detail: 'My routine changes with classes and commitments.' },
    ],
  },
  {
    key: 'cleanliness',
    category: 'Shared space',
    title: 'How do you maintain your room?',
    description: 'Think about your personal and shared space.',
    options: [
      { value: 'daily_organised', label: 'Everything has its place', detail: 'I tidy up daily and prefer an organised room.' },
      { value: 'regular_weekly', label: 'I reset things every few days', detail: 'Some clutter is fine, but I clean regularly.' },
      { value: 'relaxed_clutter', label: 'I am relaxed about personal clutter', detail: 'My side can get messy, but I respect shared areas.' },
      { value: 'shared_space_priority', label: 'Shared spaces are my priority', detail: 'Common spaces should always stay clean.' },
    ],
  },
  {
    key: 'noise_tolerance',
    category: 'Room atmosphere',
    title: 'What kind of noise are you comfortable with?',
    description: 'Consider music, calls, alarms and everyday sounds.',
    options: [
      { value: 'quiet_environment', label: 'I need a quiet room', detail: 'Loud calls, music and videos disturb me easily.' },
      { value: 'low_background_noise', label: 'A little background noise is okay', detail: 'Normal conversation and low-volume audio are fine.' },
      { value: 'headphones_preferred', label: 'Headphones solve most things', detail: 'Keep loud audio personal and I am flexible.' },
      { value: 'noise_flexible', label: 'I am quite noise tolerant', detail: 'Everyday sounds and occasional calls are fine.' },
    ],
  },
  {
    key: 'study_environment',
    category: 'Study habits',
    title: 'Where do you concentrate best?',
    description: 'Think about your usual study routine.',
    options: [
      { value: 'room_silence', label: 'Quiet room, minimal distractions', detail: 'I prefer studying in the room with little noise.' },
      { value: 'library_focused', label: 'I usually study outside', detail: 'Library or study areas work best for me.' },
      { value: 'group_study', label: 'I enjoy studying with people', detail: 'Discussion and group study help me learn.' },
      { value: 'flexible_study', label: 'It depends on the task', detail: 'I switch between studying alone and with others.' },
    ],
  },
  {
    key: 'personal_space',
    category: 'Boundaries',
    title: 'What makes sharing a room comfortable?',
    description: 'Think about belongings, privacy and time together.',
    options: [
      { value: 'strong_boundaries', label: 'Clear personal boundaries', detail: 'Ask before borrowing things and respect alone time.' },
      { value: 'friendly_with_boundaries', label: 'Friendly, but with mutual respect', detail: 'I enjoy conversations, but belongings stay personal.' },
      { value: 'shared_everyday', label: 'I like sharing everyday things', detail: 'Sharing small items and spending time together feels natural.' },
      { value: 'social_and_open', label: 'I enjoy an open environment', detail: 'I am comfortable with frequent interaction.' },
    ],
  },
  {
    key: 'guests',
    category: 'Visitors',
    title: 'How do you feel about friends visiting your room?',
    description: 'Roommate comfort and communication matter.',
    options: [
      { value: 'rare_guests', label: 'Prefer a mostly private room', detail: 'Visitors should be rare and discussed beforehand.' },
      { value: 'occasional_planned', label: 'Occasional planned visits', detail: 'A friend visiting sometimes is fine with prior notice.' },
      { value: 'frequent_social', label: 'I enjoy having friends over', detail: 'I like socialising, provided my roommate is comfortable.' },
      { value: 'overnight_visits', label: 'Longer visits need discussion', detail: 'Longer visits should always be mutually agreed.' },
    ],
  },
  {
    key: 'social_style',
    category: 'Social energy',
    title: 'After a long college day, what kind of interaction feels right?',
    description: 'Think about how you recharge and connect.',
    options: [
      { value: 'quiet_independent', label: 'Quiet time to recharge', detail: 'I enjoy my own space after a busy day.' },
      { value: 'small_circle', label: 'A few good conversations', detail: 'I prefer one-to-one conversations or a small circle.' },
      { value: 'shared_activities', label: 'Doing things together', detail: 'I enjoy meals, shows or activities with my roommate.' },
      { value: 'highly_social', label: 'A lively social environment', detail: 'I like meeting people and having an active atmosphere.' },
    ],
  },
]

const initialPreferences = {
  ac_preference: 'no_preference',
  budget_max: '',
  budget_period: 'monthly',
  sharing_preference: 'any',
  laundry_preference: 'no_preference',
  mess_preference: 'no_preference',
}

const steps = [
  { label: 'About you', short: '01' },
  { label: 'Living preferences', short: '02' },
  { label: 'Lifestyle', short: '03' },
]

function FieldLabel({ children }) {
  return (
    <label className="mb-2 block text-xs font-semibold text-[#494640]">
      {children}
    </label>
  )
}

function OptionCard({ selected, onClick, label, detail }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
        selected
          ? 'border-[#B28A00] bg-[#FFF9E8]'
          : 'border-[#E8E2D9] bg-white hover:border-[#C9BFAF]'
      }`}
    >
      <span
        className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border ${
          selected
            ? 'border-charcoal bg-charcoal text-white'
            : 'border-[#D5CFC5]'
        }`}
      >
        {selected && <Check size={11} strokeWidth={3} />}
      </span>

      <span>
        <span className="block text-sm font-semibold text-charcoal">
          {label}
        </span>
        <span className="mt-1 block text-xs leading-5 text-[#89847C]">
          {detail}
        </span>
      </span>
    </button>
  )
}

function Stepper({ activeStep, completed, onStepClick }) {
  return (
    <div className="mb-6 rounded-2xl border border-[#E8E2D9] bg-white px-5 py-5 sm:px-8">
      <div className="relative grid grid-cols-3">
        <div className="absolute left-[16.66%] right-[16.66%] top-[15px] h-px bg-[#E8E2D9]" />

        <div
          className="absolute left-[16.66%] top-[15px] h-px bg-[#B28A00] transition-all duration-300"
          style={{
            width: `${Math.min(activeStep, 2) * 33.33}%`,
          }}
        />

        {steps.map((step, index) => {
          const isDone = completed[index]
          const isActive = activeStep === index
          const isAvailable = index <= activeStep || isDone

          return (
            <button
              key={step.label}
              type="button"
              disabled={!isAvailable}
              onClick={() => onStepClick(index)}
              className="relative z-10 flex flex-col items-center gap-2 disabled:cursor-not-allowed"
            >
              <span
                className={`flex h-[31px] w-[31px] items-center justify-center rounded-full border text-[11px] font-semibold transition-colors ${
                  isDone
                    ? 'border-[#287A52] bg-[#287A52] text-white'
                    : isActive
                      ? 'border-charcoal bg-charcoal text-white'
                      : 'border-[#DED9D0] bg-white text-[#99938A]'
                }`}
              >
                {isDone ? <Check size={14} /> : step.short}
              </span>

              <span
                className={`text-[11px] font-medium sm:text-xs ${
                  isActive || isDone
                    ? 'text-charcoal'
                    : 'text-[#A09A90]'
                }`}
              >
                {step.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function TextInput({ value, onChange, placeholder, maxLength, disabled }) {
  return (
    <input
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      maxLength={maxLength}
      disabled={disabled}
      className="w-full rounded-xl border border-[#E8E2D9] bg-white px-4 py-3 text-sm text-charcoal outline-none transition focus:border-[#B28A00] disabled:bg-[#F8F5F0]"
    />
  )
}

export default function OnboardingPage() {
  const { student } = useAuth()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [activeStep, setActiveStep] = useState(0)
  const [questionIndex, setQuestionIndex] = useState(0)

  const [profileDone, setProfileDone] = useState(false)
  const [preferencesDone, setPreferencesDone] = useState(false)
  const [answersDone, setAnswersDone] = useState(false)

  const [bio, setBio] = useState('')
  const [interests, setInterests] = useState('')
  const [preferences, setPreferences] = useState(initialPreferences)
  const [answers, setAnswers] = useState({})

  useEffect(() => {
    async function loadData() {
      try {
        const [studentData, status] = await Promise.all([
          getMyStudentData(),
          getOnboardingStatus(),
        ])

        setBio(studentData.profile?.bio || '')
        setInterests(studentData.profile?.interests || '')

        if (studentData.preferences) {
          setPreferences({
            ...initialPreferences,
            ...studentData.preferences,
            budget_max: studentData.preferences.budget_max ?? '',
          })
        }

        const savedAnswers = {}

        studentData.questionnaire_answers?.forEach((answer) => {
          savedAnswers[answer.question_key] = answer.answer_value
        })

        setAnswers(savedAnswers)
        setProfileDone(status.profile_complete)
        setPreferencesDone(status.preferences_complete)
        setAnswersDone(status.answers_complete)

        if (status.onboarding_complete) {
          setActiveStep(2)
        } else if (status.profile_complete && status.preferences_complete) {
          setActiveStep(2)
        } else if (status.profile_complete) {
          setActiveStep(1)
        }
      } catch (err) {
        setError(err.message || 'Unable to load your profile.')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const currentQuestion = questions[questionIndex]
  const answeredCount = questions.filter((question) =>
    Boolean(answers[question.key]),
  ).length

  const completedCount = [
    profileDone,
    preferencesDone,
    answersDone,
  ].filter(Boolean).length

  const allComplete = completedCount === 3

  function clearMessages() {
    setError('')
    setSuccess('')
  }

  function openStep(index) {
    clearMessages()

    if (index === 1 && !profileDone) return
    if (index === 2 && !preferencesDone) return

    setActiveStep(index)

    if (index === 2) {
      setQuestionIndex(0)
    }
  }

  function updatePreference(key, value) {
    setPreferences((current) => ({
      ...current,
      [key]: value,
    }))
  }

  function updateAnswer(key, value) {
    setAnswers((current) => ({
      ...current,
      [key]: value,
    }))
  }

  async function saveProfile() {
    clearMessages()

    if (!bio.trim()) {
      setError('Please add a short introduction.')
      return
    }

    setSaving(true)

    try {
      await saveMyProfile({
        bio: bio.trim(),
        interests: interests.trim() || null,
      })

      setProfileDone(true)
      setActiveStep(1)
      setSuccess('Your details have been saved.')
    } catch (err) {
      setError(err.message || 'Unable to save your profile.')
    } finally {
      setSaving(false)
    }
  }

  async function savePreferences() {
    clearMessages()

    if (
      preferences.budget_max !== '' &&
      (Number(preferences.budget_max) < 0 ||
        Number(preferences.budget_max) > 10000000)
    ) {
      setError('Please enter a valid accommodation budget.')
      return
    }

    setSaving(true)

    try {
      await saveMyPreferences({
        ...preferences,
        budget_max:
          preferences.budget_max === ''
            ? null
            : Number(preferences.budget_max),
        budget_period:
          preferences.budget_max === ''
            ? null
            : preferences.budget_period,
      })

      setPreferencesDone(true)
      setActiveStep(2)
      setQuestionIndex(0)
      setSuccess('Your preferences have been saved.')
    } catch (err) {
      setError(err.message || 'Unable to save your preferences.')
    } finally {
      setSaving(false)
    }
  }

  async function saveCurrentAnswer() {
    clearMessages()

    const selectedAnswer = answers[currentQuestion.key]

    if (!selectedAnswer) {
      setError('Choose an answer to continue.')
      return
    }

    setSaving(true)

    try {
      await saveMyAnswers([
        {
          question_key: currentQuestion.key,
          answer_value: selectedAnswer,
        },
      ])

      if (questionIndex < questions.length - 1) {
        setQuestionIndex((current) => current + 1)
      } else {
        const status = await getOnboardingStatus()

        setAnswersDone(status.answers_complete)

        if (status.onboarding_complete) {
          setSuccess('Your Roomera profile is complete.')
        } else {
          setError('Please review your answers. Some are still missing.')
        }
      }
    } catch (err) {
      setError(err.message || 'Unable to save your answer.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoaderCircle size={22} className="animate-spin text-charcoal" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[760px] pb-12">
      <Link
        to="/dashboard"
        className="mb-5 inline-flex items-center gap-2 text-xs font-medium text-[#89847C] hover:text-charcoal"
      >
        <ArrowLeft size={14} />
        Dashboard
      </Link>

      <div className="mb-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A09A90]">
              YOUR ROOMERA PROFILE
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-charcoal">
              {allComplete ? 'Profile completed' : 'Let’s get you settled'}
            </h1>
            <p className="mt-1 text-sm text-[#89847C]">
              {allComplete
                ? 'You’re ready to discover compatible roommates.'
                : 'A few details to help us find your roommate.'}
            </p>
          </div>

          <span className="text-xs font-semibold text-[#777168]">
            {completedCount} of 3 completed
          </span>
        </div>
      </div>

      <Stepper
        activeStep={activeStep}
        completed={[profileDone, preferencesDone, answersDone]}
        onStepClick={openStep}
      />

      {error && (
        <div className="mb-4 rounded-lg border border-[#EBCBC7] bg-[#FFF4F2] px-4 py-3 text-xs text-[#B33A32]">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-lg border border-[#CFE3D5] bg-[#F1F8F3] px-4 py-3 text-xs text-[#287A52]">
          {success}
        </div>
      )}

      <div className="rounded-2xl border border-[#E8E2D9] bg-white">
        {activeStep === 0 && (
          <>
            <div className="border-b border-[#EEE9E1] px-5 py-5 sm:px-8">
              <h2 className="text-base font-bold text-charcoal">About you</h2>
              <p className="mt-1 text-xs text-[#89847C]">
                Introduce yourself to your future roommate.
              </p>
            </div>

            <div className="space-y-5 px-5 py-6 sm:px-8">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <FieldLabel>Full name</FieldLabel>
                  <TextInput value={student?.full_name || ''} disabled />
                </div>

                <div>
                  <FieldLabel>Course</FieldLabel>
                  <TextInput value={student?.course || ''} disabled />
                </div>
              </div>

              <div>
                <FieldLabel>Introduce yourself *</FieldLabel>
                <textarea
                  value={bio}
                  onChange={(event) => setBio(event.target.value)}
                  maxLength={500}
                  rows={4}
                  placeholder="Tell your future roommate a little about yourself..."
                  className="w-full resize-none rounded-xl border border-[#E8E2D9] px-4 py-3 text-sm leading-6 text-charcoal outline-none transition focus:border-[#B28A00]"
                />
                <p className="mt-1 text-right text-[10px] text-[#A09A90]">
                  {bio.length}/500
                </p>
              </div>

              <div>
                <FieldLabel>Interests and hobbies</FieldLabel>
                <TextInput
                  value={interests}
                  onChange={(event) => setInterests(event.target.value)}
                  maxLength={500}
                  placeholder="Reading, badminton, music..."
                />
              </div>
            </div>

            <div className="flex justify-end border-t border-[#EEE9E1] px-5 py-4 sm:px-8">
              <button
                type="button"
                onClick={saveProfile}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-charcoal px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#393633] disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save & continue'}
                {saving
                  ? <LoaderCircle size={14} className="animate-spin" />
                  : <ArrowRight size={14} />}
              </button>
            </div>
          </>
        )}

        {activeStep === 1 && (
          <>
            <div className="border-b border-[#EEE9E1] px-5 py-5 sm:px-8">
              <h2 className="text-base font-bold text-charcoal">Living preferences</h2>
              <p className="mt-1 text-xs text-[#89847C]">
                Choose what works best for your stay.
              </p>
            </div>

            <div className="grid gap-5 px-5 py-6 sm:grid-cols-2 sm:px-8">
              <div>
                <FieldLabel>Air conditioning</FieldLabel>
                <select
                  value={preferences.ac_preference}
                  onChange={(event) => updatePreference('ac_preference', event.target.value)}
                  className="w-full rounded-xl border border-[#E8E2D9] bg-white px-4 py-3 text-sm text-charcoal"
                >
                  <option value="no_preference">No preference</option>
                  <option value="ac">AC preferred</option>
                  <option value="non_ac">Non-AC preferred</option>
                </select>
              </div>

              <div>
                <FieldLabel>Room sharing</FieldLabel>
                <select
                  value={preferences.sharing_preference}
                  onChange={(event) => updatePreference('sharing_preference', event.target.value)}
                  className="w-full rounded-xl border border-[#E8E2D9] bg-white px-4 py-3 text-sm text-charcoal"
                >
                  <option value="any">No preference</option>
                  <option value="single">Single occupancy</option>
                  <option value="double">Two people</option>
                  <option value="triple">Three people</option>
                </select>
              </div>

              <div>
                <FieldLabel>Maximum budget (₹)</FieldLabel>
                <TextInput
                  value={preferences.budget_max}
                  onChange={(event) => updatePreference('budget_max', event.target.value)}
                  placeholder="Your maximum budget"
                />
              </div>

              <div>
                <FieldLabel>Budget period</FieldLabel>
                <select
                  value={preferences.budget_period || 'monthly'}
                  disabled={preferences.budget_max === ''}
                  onChange={(event) => updatePreference('budget_period', event.target.value)}
                  className="w-full rounded-xl border border-[#E8E2D9] bg-white px-4 py-3 text-sm text-charcoal disabled:bg-[#F8F5F0]"
                >
                  <option value="monthly">Monthly</option>
                  <option value="semester">Per semester</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>

              <div>
                <FieldLabel>Laundry service</FieldLabel>
                <select
                  value={preferences.laundry_preference}
                  onChange={(event) => updatePreference('laundry_preference', event.target.value)}
                  className="w-full rounded-xl border border-[#E8E2D9] bg-white px-4 py-3 text-sm text-charcoal"
                >
                  <option value="no_preference">No preference</option>
                  <option value="required">I need it</option>
                  <option value="not_required">I don't need it</option>
                </select>
              </div>

              <div>
                <FieldLabel>Mess / catering</FieldLabel>
                <select
                  value={preferences.mess_preference}
                  onChange={(event) => updatePreference('mess_preference', event.target.value)}
                  className="w-full rounded-xl border border-[#E8E2D9] bg-white px-4 py-3 text-sm text-charcoal"
                >
                  <option value="no_preference">No preference</option>
                  <option value="required">I need it</option>
                  <option value="not_required">I don't need it</option>
                </select>
              </div>
            </div>

            <div className="flex justify-between border-t border-[#EEE9E1] px-5 py-4 sm:px-8">
              <button
                type="button"
                onClick={() => openStep(0)}
                className="text-xs font-medium text-[#777168] hover:text-charcoal"
              >
                Back
              </button>

              <button
                type="button"
                onClick={savePreferences}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-charcoal px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#393633] disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save & continue'}
                {saving
                  ? <LoaderCircle size={14} className="animate-spin" />
                  : <ArrowRight size={14} />}
              </button>
            </div>
          </>
        )}

        {activeStep === 2 && !allComplete && (
          <>
            <div className="border-b border-[#EEE9E1] px-5 py-5 sm:px-8">
              <h2 className="text-base font-bold text-charcoal">Roommate compatibility</h2>
              <p className="mt-1 text-xs text-[#89847C]">
                Your everyday habits help us find a better match.
              </p>
            </div>

            <div className="px-5 py-6 sm:px-8">
              <div className="mb-6">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-charcoal">
                    Question {questionIndex + 1} of {questions.length}
                  </span>
                  <span className="text-[#89847C]">
                    {answeredCount} answered
                  </span>
                </div>

                <div className="h-1.5 overflow-hidden rounded-full bg-[#EEEAE3]">
                  <div
                    className="h-full rounded-full bg-[#D9A800] transition-all duration-300"
                    style={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }}
                  />
                </div>
              </div>

              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#A17C00]">
                {currentQuestion.category}
              </p>

              <h3 className="mt-2 text-lg font-bold leading-7 text-charcoal">
                {currentQuestion.title}
              </h3>

              <p className="mt-1 text-xs leading-5 text-[#89847C]">
                {currentQuestion.description}
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {currentQuestion.options.map((option) => (
                  <OptionCard
                    key={option.value}
                    label={option.label}
                    detail={option.detail}
                    selected={answers[currentQuestion.key] === option.value}
                    onClick={() => updateAnswer(currentQuestion.key, option.value)}
                  />
                ))}
              </div>
            </div>

            <div className="flex justify-between border-t border-[#EEE9E1] px-5 py-4 sm:px-8">
              <button
                type="button"
                onClick={() => {
                  if (questionIndex > 0) {
                    setQuestionIndex((current) => current - 1)
                  } else {
                    openStep(1)
                  }
                }}
                className="text-xs font-medium text-[#777168] hover:text-charcoal"
              >
                Back
              </button>

              <button
                type="button"
                onClick={saveCurrentAnswer}
                disabled={saving || !answers[currentQuestion.key]}
                className="inline-flex items-center gap-2 rounded-lg bg-charcoal px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#393633] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? 'Saving...'
                  : questionIndex === questions.length - 1
                    ? 'Finish'
                    : 'Save & next'}
                {saving
                  ? <LoaderCircle size={14} className="animate-spin" />
                  : <ArrowRight size={14} />}
              </button>
            </div>
          </>
        )}

        {activeStep === 2 && allComplete && (
          <div className="px-6 py-12 text-center">
            <CheckCircle2 size={30} className="mx-auto text-[#287A52]" />
            <h2 className="mt-4 text-lg font-bold text-charcoal">
              Your profile is complete
            </h2>
            <p className="mt-1 text-sm text-[#89847C]">
              You’re ready to discover compatible roommates.
            </p>
            <Link
              to="/dashboard"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-charcoal px-5 py-3 text-xs font-semibold text-white hover:bg-[#393633]"
            >
              Go to dashboard
              <ArrowRight size={14} />
            </Link>
          </div>
        )}
      </div>

      <p className="mt-4 text-center text-[11px] text-[#A09A90]">
        Your answers help Roomera understand your roommate preferences.
      </p>
    </div>
  )
}
