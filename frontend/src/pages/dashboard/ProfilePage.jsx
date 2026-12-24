
import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  BookOpen,
  Check,
  Coffee,
  Headphones,
  Leaf,
  LoaderCircle,
  Music2,
  Pencil,
  Save,
  Sparkles,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'

import { useAuth } from '../../context/useAuth'
import {
  getMyStudentData,
  saveMyProfile,
  saveMyPreferences,
  saveMyAnswers,
} from '../../services/onboardingService'

// --------------------------------------------------
// AVATAR STYLES
// --------------------------------------------------

const avatarOptions = [
  { key: 'minimal', label: 'Minimal', icon: Sparkles, color: 'bg-[#F3E6D3]', text: 'text-[#8B6B32]' },
  { key: 'nature', label: 'Nature', icon: Leaf, color: 'bg-[#E2EFE5]', text: 'text-[#477A55]' },
  { key: 'reader', label: 'Reader', icon: BookOpen, color: 'bg-[#E8E5F4]', text: 'text-[#6B5D9B]' },
  { key: 'music', label: 'Music', icon: Music2, color: 'bg-[#F5E4E8]', text: 'text-[#A45E72]' },
  { key: 'coffee', label: 'Coffee', icon: Coffee, color: 'bg-[#F1E5D9]', text: 'text-[#8B6347]' },
  { key: 'chill', label: 'Chill', icon: Headphones, color: 'bg-[#E1EBF2]', text: 'text-[#547A96]' },
]

const defaultPreferences = {
  ac_preference: 'no_preference',
  budget_max: '',
  budget_period: 'monthly',
  sharing_preference: 'any',
  laundry_preference: 'no_preference',
  mess_preference: 'no_preference',
}

const questionDetails = [
  {
    key: 'sleep_schedule',
    title: 'Sleep schedule',
    labels: {
      early_riser: 'Early to bed, early to rise',
      regular_schedule: 'Fairly regular routine',
      late_sleeper: 'Night owl',
      variable_schedule: 'Variable timings',
    },
  },
  {
    key: 'cleanliness',
    title: 'Room cleanliness',
    labels: {
      daily_organised: 'Everything has its place',
      regular_weekly: 'I tidy up every few days',
      relaxed_clutter: 'Relaxed about personal clutter',
      shared_space_priority: 'Shared spaces come first',
    },
  },
  {
    key: 'noise_tolerance',
    title: 'Noise preference',
    labels: {
      quiet_environment: 'Prefer a quiet room',
      low_background_noise: 'Some background noise is fine',
      headphones_preferred: 'Headphones work for me',
      noise_flexible: 'Quite noise tolerant',
    },
  },
  {
    key: 'study_environment',
    title: 'Study environment',
    labels: {
      room_silence: 'Quiet room',
      library_focused: 'Library or study area',
      group_study: 'Group study',
      flexible_study: 'Depends on the task',
    },
  },
  {
    key: 'personal_space',
    title: 'Personal space',
    labels: {
      strong_boundaries: 'Clear personal boundaries',
      friendly_with_boundaries: 'Friendly with mutual respect',
      shared_everyday: 'Comfortable sharing everyday things',
      social_and_open: 'Enjoy an open environment',
    },
  },
  {
    key: 'guests',
    title: 'Visitors',
    labels: {
      rare_guests: 'Prefer a mostly private room',
      occasional_planned: 'Occasional planned visits',
      frequent_social: 'Enjoy having friends over',
      overnight_visits: 'Longer visits need discussion',
    },
  },
  {
    key: 'social_style',
    title: 'Social style',
    labels: {
      quiet_independent: 'Quiet time to recharge',
      small_circle: 'Prefer a small circle',
      shared_activities: 'Enjoy shared activities',
      highly_social: 'Enjoy a lively social environment',
    },
  },
]

const preferenceLabels = {
  ac_preference: {
    ac: 'AC preferred',
    non_ac: 'Non-AC preferred',
    no_preference: 'No preference',
  },
  sharing_preference: {
    single: 'Single occupancy',
    double: 'Two people',
    triple: 'Three people',
    any: 'No preference',
  },
  laundry_preference: {
    required: 'Required',
    not_required: 'Not required',
    no_preference: 'No preference',
  },
  mess_preference: {
    required: 'Required',
    not_required: 'Not required',
    no_preference: 'No preference',
  },
}

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'S'
}

function getAvatar(key) {
  return avatarOptions.find((item) => item.key === key) || avatarOptions[0]
}

function SectionHeading({ title, action }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-sm font-bold text-charcoal">{title}</h2>
      {action}
    </div>
  )
}

function InfoItem({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] text-[#969087]">{label}</p>
      <p className="mt-1 break-words text-sm font-medium text-charcoal">
        {value || 'Not added'}
      </p>
    </div>
  )
}

function PreferenceItem({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[#F0ECE5] py-3 last:border-0">
      <span className="text-xs text-[#777168]">{label}</span>
      <span className="text-right text-xs font-semibold text-charcoal">
        {value || 'Not specified'}
      </span>
    </div>
  )
}

function SelectField({ label, value, onChange, options }) {
  return (
    <div>
      <label className="mb-2 block text-xs font-semibold text-[#494640]">
        {label}
      </label>
      <select
        value={value}
        onChange={onChange}
        className="w-full rounded-lg border border-[#E8E2D9] bg-white px-3 py-2.5 text-sm text-charcoal outline-none focus:border-[#B28A00]"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}

// --------------------------------------------------
// PROFILE PAGE
// --------------------------------------------------

export default function ProfilePage() {
  const { student } = useAuth()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [bio, setBio] = useState('')
  const [interests, setInterests] = useState('')
  const [avatarKey, setAvatarKey] = useState('minimal')
  const [preferences, setPreferences] = useState(defaultPreferences)
  const [answers, setAnswers] = useState({})

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await getMyStudentData()

        setBio(data.profile?.bio || '')
        setInterests(data.profile?.interests || '')
        setAvatarKey(data.profile?.avatar_key || 'minimal')

        if (data.preferences) {
          setPreferences({
            ...defaultPreferences,
            ...data.preferences,
            budget_max: data.preferences.budget_max ?? '',
          })
        }

        const savedAnswers = {}
        data.questionnaire_answers?.forEach((item) => {
          savedAnswers[item.question_key] = item.answer_value
        })
        setAnswers(savedAnswers)
      } catch (err) {
        setError(err.message || 'Unable to load your profile.')
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [])

  const fullName = student?.full_name || 'Student'
  const avatar = getAvatar(avatarKey)
  const AvatarIcon = avatar.icon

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

  function cancelEditing() {
    setEditing(false)
    setError('')
  }

  async function handleSave() {
    setError('')
    setSuccess('')

    if (bio.length > 500 || interests.length > 500) {
      setError('Please keep your introduction and interests within 500 characters.')
      return
    }

    const answerPayload = questionDetails
      .filter((question) => answers[question.key])
      .map((question) => ({
        question_key: question.key,
        answer_value: answers[question.key],
      }))

    setSaving(true)

    try {
      await Promise.all([
        saveMyProfile({
          bio: bio.trim() || null,
          interests: interests.trim() || null,
          avatar_key: avatarKey,
        }),
        saveMyPreferences({
          ...preferences,
          budget_max:
            preferences.budget_max === ''
              ? null
              : Number(preferences.budget_max),
          budget_period:
            preferences.budget_max === ''
              ? null
              : preferences.budget_period,
        }),
        ...(answerPayload.length
          ? [saveMyAnswers(answerPayload)]
          : []),
      ])

      setEditing(false)
      setSuccess('Profile updated successfully.')
    } catch (err) {
      setError(err.message || 'Unable to update your profile.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[45vh] items-center justify-center">
        <LoaderCircle size={22} className="animate-spin text-charcoal" />
      </div>
    )
  }

  const completedAnswers = questionDetails.filter(
    (question) => answers[question.key],
  ).length

  return (
    <div className="mx-auto max-w-[900px] pb-10">
      <Link
        to="/dashboard"
        className="mb-5 inline-flex items-center gap-2 text-xs font-medium text-[#89847C] hover:text-charcoal"
      >
        <ArrowLeft size={14} />
        Dashboard
      </Link>

      {/* PAGE HEADER */}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-charcoal">
            My profile
          </h1>
          <p className="mt-1 text-xs text-[#89847C]">
            Your details and roommate preferences.
          </p>
        </div>

        {!editing ? (
          <button
            type="button"
            onClick={() => {
              setEditing(true)
              setError('')
              setSuccess('')
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-[#DED8CE] bg-white px-4 py-2.5 text-xs font-semibold text-charcoal transition hover:bg-[#F8F5F0]"
          >
            <Pencil size={13} />
            Edit profile
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={cancelEditing}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DED8CE] bg-white px-3 py-2.5 text-xs font-semibold text-[#777168] hover:bg-[#F8F5F0]"
            >
              <X size={13} />
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-charcoal px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#393633] disabled:opacity-60"
            >
              {saving ? (
                <LoaderCircle size={13} className="animate-spin" />
              ) : (
                <Save size={13} />
              )}
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        )}
      </div>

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

      {/* IDENTITY */}

      <section className="mb-4 rounded-xl border border-[#E8E2D9] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <div
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${avatar.color} ${avatar.text}`}
          >
            <AvatarIcon size={22} strokeWidth={1.7} />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold text-charcoal">{fullName}</h2>
            <p className="mt-0.5 text-xs text-[#89847C]">
              {student?.course || 'Course not available'}
              {student?.academic_year ? ` · ${student.academic_year}` : ''}
            </p>
            <p className="mt-1 text-[11px] text-[#A09A90]">
              {student?.institutional_email || ''}
            </p>
          </div>

          <span className="rounded-full bg-[#F1F8F3] px-3 py-1.5 text-[10px] font-semibold text-[#287A52]">
            Roomera student
          </span>
        </div>

        {editing && (
          <div className="mt-5 border-t border-[#F0ECE5] pt-4">
            <p className="mb-3 text-xs font-semibold text-charcoal">
              Choose your avatar
            </p>

            <div className="flex flex-wrap gap-3">
              {avatarOptions.map((option) => {
                const Icon = option.icon
                const selected = avatarKey === option.key

                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setAvatarKey(option.key)}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 transition ${
                      selected
                        ? 'border-charcoal bg-[#F8F5F0]'
                        : 'border-[#E8E2D9] hover:border-[#C9BFAF]'
                    }`}
                  >
                    <span className={`flex h-7 w-7 items-center justify-center rounded-full ${option.color} ${option.text}`}>
                      <Icon size={14} />
                    </span>
                    <span className="text-xs font-medium text-charcoal">
                      {option.label}
                    </span>
                    {selected && <Check size={12} />}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </section>

      <div className="grid gap-4 md:grid-cols-[1.05fr_0.95fr]">
        {/* ABOUT */}

        <section className="rounded-xl border border-[#E8E2D9] bg-white p-5">
          <SectionHeading title="About me" />

          {editing ? (
            <div className="space-y-4">
              <div>
                <FieldLabelForProfile>Introduction</FieldLabelForProfile>
                <textarea
                  value={bio}
                  onChange={(event) => setBio(event.target.value)}
                  rows={4}
                  maxLength={500}
                  placeholder="A little about yourself..."
                  className="w-full resize-none rounded-lg border border-[#E8E2D9] px-3 py-2.5 text-sm text-charcoal outline-none focus:border-[#B28A00]"
                />
                <p className="mt-1 text-right text-[10px] text-[#A09A90]">
                  {bio.length}/500
                </p>
              </div>

              <div>
                <FieldLabelForProfile>Interests and hobbies</FieldLabelForProfile>
                <input
                  value={interests}
                  onChange={(event) => setInterests(event.target.value)}
                  maxLength={500}
                  placeholder="Music, reading, sports..."
                  className="w-full rounded-lg border border-[#E8E2D9] px-3 py-2.5 text-sm text-charcoal outline-none focus:border-[#B28A00]"
                />
              </div>
            </div>
          ) : (
            <>
              <p className="whitespace-pre-wrap text-sm leading-6 text-[#5E5C58]">
                {bio || 'No introduction added yet.'}
              </p>

              <div className="mt-5 border-t border-[#F0ECE5] pt-4">
                <p className="mb-2 text-[11px] font-medium text-[#969087]">
                  INTERESTS
                </p>
                <p className="text-sm text-charcoal">
                  {interests || 'No interests added yet.'}
                </p>
              </div>
            </>
          )}
        </section>

        {/* STUDENT DETAILS */}

        <section className="rounded-xl border border-[#E8E2D9] bg-white p-5">
          <SectionHeading title="Student details" />

          <div className="grid grid-cols-2 gap-x-4 gap-y-5">
            <InfoItem label="Full name" value={fullName} />
            <InfoItem label="Course" value={student?.course} />
            <InfoItem label="Academic year" value={student?.academic_year} />
            <InfoItem label="Gender" value={student?.gender} />
            <InfoItem label="Student code" value={student?.student_code} />
            <InfoItem label="Email" value={student?.institutional_email} />
          </div>
        </section>

        {/* LIVING PREFERENCES */}

        <section className="rounded-xl border border-[#E8E2D9] bg-white p-5">
          <SectionHeading title="Living preferences" />

          {editing ? (
            <div className="space-y-4">
              <SelectField
                label="Air conditioning"
                value={preferences.ac_preference}
                onChange={(event) => updatePreference('ac_preference', event.target.value)}
                options={[
                  { value: 'no_preference', label: 'No preference' },
                  { value: 'ac', label: 'AC preferred' },
                  { value: 'non_ac', label: 'Non-AC preferred' },
                ]}
              />

              <SelectField
                label="Room sharing"
                value={preferences.sharing_preference}
                onChange={(event) => updatePreference('sharing_preference', event.target.value)}
                options={[
                  { value: 'any', label: 'No preference' },
                  { value: 'single', label: 'Single occupancy' },
                  { value: 'double', label: 'Two people' },
                  { value: 'triple', label: 'Three people' },
                ]}
              />

              <div>
                <FieldLabelForProfile>Maximum budget (₹)</FieldLabelForProfile>
                <input
                  type="number"
                  min="0"
                  max="10000000"
                  value={preferences.budget_max}
                  onChange={(event) => updatePreference('budget_max', event.target.value)}
                  placeholder="Enter budget"
                  className="w-full rounded-lg border border-[#E8E2D9] px-3 py-2.5 text-sm text-charcoal outline-none focus:border-[#B28A00]"
                />
              </div>

              <SelectField
                label="Budget period"
                value={preferences.budget_period || 'monthly'}
                onChange={(event) => updatePreference('budget_period', event.target.value)}
                options={[
                  { value: 'monthly', label: 'Monthly' },
                  { value: 'semester', label: 'Per semester' },
                  { value: 'yearly', label: 'Yearly' },
                ]}
              />

              <SelectField
                label="Laundry service"
                value={preferences.laundry_preference}
                onChange={(event) => updatePreference('laundry_preference', event.target.value)}
                options={[
                  { value: 'no_preference', label: 'No preference' },
                  { value: 'required', label: 'Required' },
                  { value: 'not_required', label: 'Not required' },
                ]}
              />

              <SelectField
                label="Mess / catering"
                value={preferences.mess_preference}
                onChange={(event) => updatePreference('mess_preference', event.target.value)}
                options={[
                  { value: 'no_preference', label: 'No preference' },
                  { value: 'required', label: 'Required' },
                  { value: 'not_required', label: 'Not required' },
                ]}
              />
            </div>
          ) : (
            <>
              <PreferenceItem
                label="Air conditioning"
                value={preferenceLabels.ac_preference[preferences.ac_preference]}
              />
              <PreferenceItem
                label="Room sharing"
                value={preferenceLabels.sharing_preference[preferences.sharing_preference]}
              />
              <PreferenceItem
                label="Budget"
                value={
                  preferences.budget_max
                    ? `₹${Number(preferences.budget_max).toLocaleString('en-IN')} / ${preferences.budget_period || 'monthly'}`
                    : 'Not specified'
                }
              />
              <PreferenceItem
                label="Laundry"
                value={preferenceLabels.laundry_preference[preferences.laundry_preference]}
              />
              <PreferenceItem
                label="Mess / catering"
                value={preferenceLabels.mess_preference[preferences.mess_preference]}
              />
            </>
          )}
        </section>

        {/* LIFESTYLE ANSWERS */}

        <section className="rounded-xl border border-[#E8E2D9] bg-white p-5">
          <SectionHeading
            title="Roommate lifestyle"
            action={
              <span className="text-[10px] text-[#969087]">
                {completedAnswers}/7 answered
              </span>
            }
          />

          {editing ? (
            <div className="space-y-4">
              {questionDetails.map((question) => (
                <SelectField
                  key={question.key}
                  label={question.title}
                  value={answers[question.key] || ''}
                  onChange={(event) => updateAnswer(question.key, event.target.value)}
                  options={[
                    { value: '', label: 'Choose an answer' },
                    ...Object.entries(question.labels).map(([value, label]) => ({
                      value,
                      label,
                    })),
                  ]}
                />
              ))}
            </div>
          ) : (
            <div>
              {questionDetails.map((question) => {
                const answer = answers[question.key]

                return (
                  <div
                    key={question.key}
                    className="border-b border-[#F0ECE5] py-3 last:border-0"
                  >
                    <p className="text-[11px] text-[#969087]">
                      {question.title}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-charcoal">
                      {question.labels[answer] || 'Not answered'}
                    </p>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>

      {editing && (
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={cancelEditing}
            disabled={saving}
            className="rounded-lg border border-[#DED8CE] bg-white px-4 py-2.5 text-xs font-semibold text-[#777168]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-charcoal px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#393633] disabled:opacity-60"
          >
            {saving ? (
              <LoaderCircle size={13} className="animate-spin" />
            ) : (
              <Save size={13} />
            )}
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      )}
    </div>
  )
}

function FieldLabelForProfile({ children }) {
  return (
    <label className="mb-2 block text-xs font-semibold text-[#494640]">
      {children}
    </label>
  )
}
