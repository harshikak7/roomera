
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { requestOtp, verifyOtp } from '../services/authService'
import { useAuth } from '../context/useAuth'
const OTP_LENGTH = 6
const RESEND_SECONDS = 60

function maskEmail(email) {
  const [name, domain] = email.split('@')
  if (!name || !domain) return email

  return `${name.slice(0, 2)}${'*'.repeat(Math.max(name.length - 2, 2))}@${domain}`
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

export default function AuthPage() {
  const navigate = useNavigate()
  const { refreshAuth } = useAuth()
  const otpRefs = useRef([])

  const [step, setStep] = useState('email')
  const [email, setEmail] = useState('')
  const [challengeId, setChallengeId] = useState('')
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [resendTimer, setResendTimer] = useState(0)

  const otpValue = otp.join('')

  useEffect(() => {
    if (step === 'otp') otpRefs.current[0]?.focus()
  }, [step])

  useEffect(() => {
    if (resendTimer <= 0) return

    const timer = window.setTimeout(() => {
      setResendTimer((current) => current - 1)
    }, 1000)

    return () => window.clearTimeout(timer)
  }, [resendTimer])

  async function handleRequestOtp(event) {
    event.preventDefault()
    setError('')

    const cleanEmail = email.trim().toLowerCase()

    if (!cleanEmail) {
      setError('Please enter your institutional email.')
      return
    }

    setLoading(true)

    try {
      const result = await requestOtp(cleanEmail)

      if (!result.challenge_id) {
        throw new Error('Unable to start verification. Please try again.')
      }

      setEmail(cleanEmail)
      setChallengeId(result.challenge_id)
      setOtp(Array(OTP_LENGTH).fill(''))
      setResendTimer(RESEND_SECONDS)
      setStep('otp')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleVerifyOtp(event) {
    event.preventDefault()
    setError('')

    if (otpValue.length !== OTP_LENGTH) {
      setError('Please enter all 6 digits.')
      return
    }

    setLoading(true)

    try {
      await verifyOtp(challengeId, otpValue)

const authenticatedStudent = await refreshAuth()

if (!authenticatedStudent) {
  throw new Error('Unable to restore your session. Please try again.')
}

navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err.message)
      setOtp(Array(OTP_LENGTH).fill(''))
      otpRefs.current[0]?.focus()
    } finally {
      setLoading(false)
    }
  }

  function handleOtpChange(index, value) {
    const digit = value.replace(/\D/g, '').slice(-1)

    setOtp((current) => {
      const updated = [...current]
      updated[index] = digit
      return updated
    })

    setError('')

    if (digit && index < OTP_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus()
    }
  }

  function handleOtpKeyDown(index, event) {
    if (event.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus()
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      otpRefs.current[index - 1]?.focus()
    }

    if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus()
    }
  }

  function handleOtpPaste(event) {
    event.preventDefault()

    const pasted = event.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, OTP_LENGTH)

    if (!pasted) return

    const digits = Array(OTP_LENGTH).fill('')
    pasted.split('').forEach((digit, index) => {
      digits[index] = digit
    })

    setOtp(digits)
    setError('')

    otpRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus()
  }

  async function handleResend() {
    if (resendTimer > 0 || loading) return

    setError('')
    setLoading(true)

    try {
      const result = await requestOtp(email)

      if (!result.challenge_id) {
        throw new Error('Unable to resend the code. Please try again.')
      }

      setChallengeId(result.challenge_id)
      setOtp(Array(OTP_LENGTH).fill(''))
      setResendTimer(RESEND_SECONDS)
      otpRefs.current[0]?.focus()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function changeEmail() {
    setStep('email')
    setOtp(Array(OTP_LENGTH).fill(''))
    setChallengeId('')
    setError('')
    setResendTimer(0)
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-cream px-5 py-12">

      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-40 h-[480px] w-[480px] rounded-full border border-marigold-shadow/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 h-[340px] w-[340px] rounded-full border border-marigold-shadow/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-30 -left-40 h-[500px] w-[500px] rounded-full bg-sand/60 blur-3xl"
      />

      <section className="relative z-6 w-full max-w-[460px]">

        <Link to="/" className="mb-4 flex justify-center">
          <span className="text-2xl font-extrabold tracking-[-0.07em] text-charcoal">
            roomera<span className="text-marigold-shadow">.</span>
          </span>
        </Link>

        <div className="rounded-card border border-roomera-border/80 bg-roomera-white px-8 py-9 shadow-[0_24px_70px_rgba(28,27,26,0.07)] sm:px-11 sm:py-8">

          {step === 'email' ? (
            <>
              <div className="mb-6 text-center">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-marigold-shadow">
                  Your space starts here
                </p>

                <h1 className="text-page-title font-extrabold tracking-[-0.05em] text-charcoal">
                  Welcome to Roomera.
                </h1>

                <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">
                  A better roommate experience begins with finding people who live like you.
                </p>
              </div>

              <form onSubmit={handleRequestOtp} className="space-y-4">
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-charcoal"
                  >
                    College email address
                  </label>

                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@college.edu"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value)
                      setError('')
                    }}
                    required
                    className="w-full rounded-control border border-roomera-border bg-cream/50 px-4 py-4 text-sm text-charcoal outline-none transition placeholder:text-muted/60 focus:border-marigold-shadow focus:bg-white focus:ring-4 focus:ring-marigold/15"
                  />
                </div>

                <ErrorMessage message={error} />

                <button
                  type="submit"
                  disabled={loading || !email.trim()}
                  className="flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-marigold px-6 font-bold text-charcoal shadow-[0_4px_0_var(--color-marigold-shadow)] transition hover:-translate-y-0.5 hover:bg-marigold-hover active:translate-y-0 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? 'Sending code...' : 'Continue with email'}
                  {!loading && <span aria-hidden="true">→</span>}
                </button>
              </form>

              <div className="my-7 flex items-center gap-3">
                <div className="h-px flex-1 bg-roomera-border" />
                <span className="text-xs text-muted">New to Roomera?</span>
                <div className="h-px flex-1 bg-roomera-border" />
              </div>

              <Link
                to="/register"
                className="flex min-h-12 w-full items-center justify-center rounded-full border border-roomera-border px-5 text-sm font-semibold text-charcoal transition hover:border-marigold-shadow hover:bg-cream"
              >
                Request access
              </Link>

              <p className="mt-6 text-center text-xs leading-6 text-muted">
                Only registered and approved students can sign in.
              </p>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={changeEmail}
                className="mb-7 text-sm font-semibold text-muted transition hover:text-charcoal"
              >
                ← Back
              </button>

              <div className="mb-8 text-center">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-marigold-shadow">
                  One last step
                </p>

                <h1 className="text-page-title font-extrabold tracking-[-0.05em] text-charcoal">
                  Check your inbox.
                </h1>

                <p className="mx-auto mt-4 max-w-xs text-sm leading-7 text-muted">
                  Enter the six-digit verification code sent to
                </p>

                <p className="mt-2 break-all text-sm font-bold text-charcoal">
                  {maskEmail(email)}
                </p>
              </div>

              <form onSubmit={handleVerifyOtp} className="space-y-5">
                <div>
                  <label className="mb-3 block text-sm font-semibold text-charcoal">
                    Verification code
                  </label>

                  <div className="grid grid-cols-6 gap-2 sm:gap-3">
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        ref={(element) => {
                          otpRefs.current[index] = element
                        }}
                        type="text"
                        inputMode="numeric"
                        autoComplete={index === 0 ? 'one-time-code' : 'off'}
                        aria-label={`Verification digit ${index + 1}`}
                        maxLength={1}
                        value={digit}
                        onChange={(event) =>
                          handleOtpChange(index, event.target.value)
                        }
                        onKeyDown={(event) =>
                          handleOtpKeyDown(index, event)
                        }
                        onPaste={handleOtpPaste}
                        className={`aspect-[0.85] w-full min-w-0 rounded-control border bg-cream/50 text-center text-xl font-bold text-charcoal outline-none transition focus:border-marigold-shadow focus:bg-white focus:ring-4 focus:ring-marigold/15 ${
                          digit ? 'border-marigold-shadow/50 bg-white' : 'border-roomera-border'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <ErrorMessage message={error} />

                <button
                  type="submit"
                  disabled={loading || otpValue.length !== OTP_LENGTH}
                  className="flex min-h-14 w-full items-center justify-center rounded-full bg-marigold px-6 font-bold text-charcoal shadow-[0_4px_0_var(--color-marigold-shadow)] transition hover:-translate-y-0.5 hover:bg-marigold-hover active:translate-y-0 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? 'Verifying...' : 'Verify and continue'}
                </button>
              </form>

              <div className="mt-7 text-center">
                <p className="text-sm text-muted">Didn't receive your code?</p>

                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resendTimer > 0 || loading}
                  className="mt-2 text-sm font-bold text-charcoal underline decoration-marigold-shadow underline-offset-4 disabled:opacity-50"
                >
                  {resendTimer > 0
                    ? `Resend code in ${resendTimer}s`
                    : 'Resend code'}
                </button>
              </div>

              <button
                type="button"
                onClick={changeEmail}
                className="mx-auto mt-6 block text-xs font-semibold text-muted hover:text-charcoal"
              >
                Use a different email address
              </button>
            </>
          )}
        </div>

        <p className="mt-7 text-center text-xs leading-6 text-muted">
          Made for better shared living.
        </p>
      </section>
    </main>
  )
}
