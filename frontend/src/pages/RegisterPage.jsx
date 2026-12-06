
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { requestAccess } from '../services/registrationService'

const initialForm = {
  full_name: '',
  institutional_email: '',
  student_code: '',
  course: '',
  academic_year: '',
  message: '',
}

function ErrorMessage({ message }) {
  if (!message) return null

  return (
    <p
      role="alert"
      className="rounded-control border border-roomera-error/20 bg-roomera-error/5 px-4 py-3 text-sm text-roomera-error"
    >
      {message}
    </p>
  )
}

function FormField({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = 'text',
  required = true,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-charcoal"
      >
        {label}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        maxLength={name === 'full_name' ? 150 : 150}
        className="w-full rounded-control border border-roomera-border bg-cream/50 px-4 py-3.5 text-sm text-charcoal outline-none transition placeholder:text-muted/60 focus:border-marigold-shadow focus:bg-white focus:ring-4 focus:ring-marigold/15"
      />
    </div>
  )
}

export default function RegisterPage() {
  const navigate = useNavigate()

  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showSuccess, setShowSuccess] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))

    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!form.full_name.trim() || !form.institutional_email.trim()) {
      setError('Please complete the required fields.')
      return
    }

    setLoading(true)

    try {
      await requestAccess({
        ...form,
        full_name: form.full_name.trim(),
        institutional_email: form.institutional_email.trim().toLowerCase(),
        student_code: form.student_code.trim(),
        course: form.course.trim(),
        academic_year: Number(form.academic_year),
        message: form.message.trim() || null,
      })

      setShowSuccess(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-cream px-5 py-12">

      {/* Background decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full border border-marigold-shadow/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -left-40 h-[500px] w-[500px] rounded-full bg-sand/60 blur-3xl"
      />

      <section className="relative z-10 w-full max-w-[540px]">

        <Link to="/" className="mb-8 flex justify-center">
          <span className="text-2xl font-extrabold tracking-[-0.07em] text-charcoal">
            roomera<span className="text-marigold-shadow">.</span>
          </span>
        </Link>

        <div className="rounded-card border border-roomera-border/80 bg-roomera-white px-6 py-8 shadow-[0_24px_70px_rgba(28,27,26,0.07)] sm:px-10 sm:py-10">

          <div className="mb-8">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-marigold-shadow">
              Join the community
            </p>

            <h1 className="text-page-title font-extrabold tracking-[-0.05em] text-charcoal">
              New to Roomera?
            </h1>

            <p className="mt-3 text-sm leading-7 text-muted">
              Tell us a little about yourself. We'll review your details and let you know when your access is ready.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            <FormField
              label="Full name"
              name="full_name"
              value={form.full_name}
              onChange={handleChange}
              placeholder="Enter your full name"
            />

            <FormField
              label="Institutional email"
              name="institutional_email"
              type="email"
              value={form.institutional_email}
              onChange={handleChange}
              placeholder="you@college.edu"
            />

            <FormField
              label="Student ID / Roll number"
              name="student_code"
              value={form.student_code}
              onChange={handleChange}
              placeholder="Enter your student ID"
            />

            <FormField
              label="Course"
              name="course"
              value={form.course}
              onChange={handleChange}
              placeholder="e.g. MSc Information Technology"
            />

            <div>
              <label
                htmlFor="academic_year"
                className="mb-2 block text-sm font-semibold text-charcoal"
              >
                Academic year
              </label>

              <select
                id="academic_year"
                name="academic_year"
                value={form.academic_year}
                onChange={handleChange}
                required
                className="w-full rounded-control border border-roomera-border bg-cream/50 px-4 py-3.5 text-sm text-charcoal outline-none transition focus:border-marigold-shadow focus:bg-white focus:ring-4 focus:ring-marigold/15"
              >
                <option value="">Select your academic year</option>
                <option value="1">First year</option>
                <option value="2">Second year</option>
                <option value="3">Third year</option>
                <option value="4">Fourth year</option>
                <option value="5">Fifth year</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="message"
                className="mb-2 block text-sm font-semibold text-charcoal"
              >
                Anything you'd like us to know?
                <span className="ml-2 font-normal text-muted">(Optional)</span>
              </label>

              <textarea
                id="message"
                name="message"
                rows={3}
                maxLength={1000}
                value={form.message}
                onChange={handleChange}
                placeholder="Write a short message..."
                className="w-full resize-y rounded-control border border-roomera-border bg-cream/50 px-4 py-3.5 text-sm text-charcoal outline-none transition placeholder:text-muted/60 focus:border-marigold-shadow focus:bg-white focus:ring-4 focus:ring-marigold/15"
              />
            </div>

            <ErrorMessage message={error} />

            <button
              type="submit"
              disabled={loading}
              className="flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-marigold px-6 font-bold text-charcoal shadow-[0_4px_0_var(--color-marigold-shadow)] transition hover:-translate-y-0.5 hover:bg-marigold-hover active:translate-y-0 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Submitting request...' : 'Request access'}
              {!loading && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-muted">
            Already have access?{' '}
            <Link
              to="/auth"
              className="font-bold text-charcoal underline decoration-marigold-shadow underline-offset-4"
            >
              Sign in
            </Link>
          </p>
        </div>
      </section>

      {/* Success modal */}
      {showSuccess && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/45 px-5 py-8 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="registration-success-title"
        >
          <div className="w-full max-w-[430px] rounded-card bg-roomera-white px-7 py-9 text-center shadow-2xl sm:px-10 sm:py-11">

            <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center rounded-full bg-marigold/20">
              <span className="text-3xl font-bold text-charcoal">✓</span>
            </div>

            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-marigold-shadow">
              You're on your way
            </p>

            <h2
              id="registration-success-title"
              className="text-2xl font-extrabold tracking-[-0.04em] text-charcoal"
            >
              Request submitted!
            </h2>

            <p className="mt-4 text-sm leading-7 text-muted">
              Thank you for your interest in Roomera! You'll be notified once your access is approved.
            </p>

            <p className="mt-3 text-sm leading-7 text-muted">
              In the meantime, explore Roomera and see how it works.
            </p>

            <button
              type="button"
              onClick={() => navigate('/demo')}
              className="mt-8 flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-marigold px-6 font-bold text-charcoal shadow-[0_4px_0_var(--color-marigold-shadow)] transition hover:-translate-y-0.5 hover:bg-marigold-hover active:translate-y-0 active:shadow-none"
            >
              Explore Roomera
              <span aria-hidden="true">→</span>
            </button>

            <Link
              to="/"
              className="mt-6 inline-block text-sm font-semibold text-muted transition hover:text-charcoal"
            >
              Back to home
            </Link>
          </div>
        </div>
      )}
    </main>
  )
}
