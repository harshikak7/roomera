import { useState } from 'react'
import { Check } from 'lucide-react'
import RoomPreview from './illustrations/RoomPreview'

// Shortened from three questions in the onboarding quiz. Local state only:
// nothing here is saved, sent or used for matching.
const questions = [
  {
    key: 'rhythm',
    title: 'When does your day wind down?',
    options: [
      { value: 'early', label: 'Early to bed', match: 'turns in early' },
      { value: 'late', label: 'Night owl', match: 'stays up late' },
    ],
  },
  {
    key: 'space',
    title: 'How do you keep your room?',
    options: [
      { value: 'tidy', label: 'All in its place', match: 'tidies up daily' },
      { value: 'relaxed', label: 'Relaxed clutter', match: 'doesn’t mind clutter' },
    ],
  },
  {
    key: 'sound',
    title: 'What noise feels comfortable?',
    options: [
      { value: 'quiet', label: 'A quiet room', match: 'likes it quiet' },
      { value: 'lively', label: 'Music is fine', match: 'is happy with music on' },
    ],
  },
]

export default function RoomTryout() {
  const [answers, setAnswers] = useState({
    rhythm: 'early',
    space: 'tidy',
    sound: 'quiet',
  })

  const [first, second, third] = questions.map(
    ({ key, options }) => options.find(({ value }) => value === answers[key]).match,
  )

  const early = answers.rhythm === 'early'
  const tidy = answers.space === 'tidy'
  const quiet = answers.sound === 'quiet'

  return (
    <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
      <RoomPreview
        early={early}
        tidy={tidy}
        quiet={quiet}
        label={`Illustration: a hostel room ${early ? 'in the morning' : 'at night'}, ${
          tidy ? 'neatly kept' : 'with clothes on the floor'
        }, ${quiet ? 'with headphones on the shelf' : 'with a guitar and a speaker playing'}.`}
        className="h-auto w-full rounded-card"
      />

      <div>
        {questions.map(({ key, title, options }) => (
          <fieldset key={key} className="mb-6">
            <legend className="mb-3 font-bold text-charcoal">{title}</legend>
            <div className="grid grid-cols-2 gap-3">
              {options.map(({ value, label }) => (
                <label key={value} className="relative cursor-pointer">
                  <input
                    type="radio"
                    name={`tryout-${key}`}
                    value={value}
                    checked={answers[key] === value}
                    onChange={() => setAnswers((current) => ({ ...current, [key]: value }))}
                    className="peer absolute inset-0 cursor-pointer appearance-none rounded-control"
                  />
                  <span className="flex min-h-12 items-center justify-between gap-2 rounded-control border border-muted px-4 py-2 text-sm font-semibold text-charcoal transition-colors duration-150 peer-checked:border-charcoal peer-checked:bg-charcoal peer-checked:text-roomera-white peer-hover:peer-not-checked:bg-sand motion-reduce:transition-none [&>svg]:invisible peer-checked:[&>svg]:visible">
                    {label}
                    <Check size={18} aria-hidden="true" className="shrink-0" />
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        <p role="status" className="text-lg font-bold leading-7 text-charcoal">
          You’d share well with someone who {first}, {second} and {third}.
        </p>
        <p className="mt-2 text-sm leading-6 text-muted">
          Just a taste of the real quiz. Nothing here is saved.
        </p>
      </div>
    </div>
  )
}
