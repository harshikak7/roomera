import { Check } from 'lucide-react'
import PrimaryLink from './PrimaryLink'
import { DEMO_PATH } from './sections'

// Small fragments of the demo's own screens, using its sample figures. Sample students are shown by
// course only, never by name or photo.
function QuestionFragment() {
  return (
    <div className="w-full space-y-2 text-sm font-semibold">
      <p className="flex items-center justify-between rounded-control bg-charcoal px-4 py-3 text-roomera-white">
        Quiet and focused <Check size={16} />
      </p>
      <p className="rounded-control border border-muted px-4 py-3 text-charcoal">With music or company</p>
    </div>
  )
}

function RecommendationFragment() {
  const samples = [
    { course: 'BBA, Year 1', match: '88%' },
    { course: 'BSc IT, Year 2', match: '81%' },
    { course: 'BCom, Year 3', match: '77%' },
  ]

  return (
    <div className="w-full text-sm">
      {samples.map(({ course, match }) => (
        <p key={course} className="flex items-center justify-between border-b border-roomera-border py-2.5 last:border-b-0">
          <span className="font-semibold text-charcoal">{course}</span>
          <span className="font-bold tabular-nums text-charcoal">{match}</span>
        </p>
      ))}
    </div>
  )
}

function MatchFragment() {
  return (
    <div className="w-full border-l-4 border-roomera-success pl-4">
      <p className="text-lg font-extrabold leading-6 text-charcoal">You both said yes</p>
      <p className="mt-1 text-sm leading-6 text-muted">You could make good roommates.</p>
    </div>
  )
}

function ChatFragment() {
  return (
    <div className="w-full space-y-2 text-sm leading-5 text-charcoal">
      <p className="mr-6 rounded-control rounded-bl-sm bg-sand px-4 py-3">Are you up early for lectures?</p>
      <p className="ml-6 rounded-control rounded-br-sm bg-marigold px-4 py-3">Most days. You?</p>
    </div>
  )
}

const steps = [
  { title: 'Answer a few questions', text: 'Make a sample profile and pick your habits.', Fragment: QuestionFragment },
  { title: 'Explore compatible roommates', text: 'Look through sample profiles. Swipe, or use the buttons.', Fragment: RecommendationFragment },
  { title: 'Experience a match', text: 'See what happens when a sample student agrees.', Fragment: MatchFragment },
  { title: 'Try the chat', text: 'Open a sample conversation and write a message.', Fragment: ChatFragment },
]

export default function DemoSection() {
  return (
    <section aria-labelledby="demo-heading" className="bg-roomera-white py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2
              id="demo-heading"
              className="text-4xl font-extrabold leading-[1.05] tracking-[-0.045em] text-charcoal sm:text-5xl"
            >
              Try it before you sign in.
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-8 text-muted">
              The demo walks you through Roomera with sample data. The profiles,
              matches and messages in it aren’t real students.
            </p>
          </div>
          <PrimaryLink to={DEMO_PATH} className="shrink-0 sm:self-start lg:self-auto">Try the demo</PrimaryLink>
        </div>

        {/* One line runs through every step: down the side on phones, across from lg. */}
        <ol className="mt-14 grid md:grid-cols-2 md:gap-x-10 lg:mt-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,5fr)_minmax(0,5fr)_minmax(0,6fr)] lg:gap-x-0">
          {steps.map(({ title, text, Fragment }, index) => (
            <li
              key={title}
              className="group relative ml-4 border-l-2 border-charcoal pb-12 pl-8 last:pb-0 md:pb-14 lg:ml-0 lg:border-l-0 lg:pb-0 lg:pl-0 lg:pr-8 lg:last:pr-0"
            >
              <div aria-hidden="true" className="mb-6 flex max-w-xs items-end lg:mb-8 lg:h-36 lg:max-w-none">
                <Fragment />
              </div>
              <div className="lg:-mr-8 lg:border-t-2 lg:border-charcoal lg:pr-8 lg:pt-6 lg:group-last:mr-0 lg:group-last:pr-0">
                <span
                  aria-hidden="true"
                  className="absolute -left-[17px] top-0 flex h-8 w-8 items-center justify-center rounded-lg bg-charcoal text-sm font-bold text-roomera-white lg:static lg:-mt-10 lg:mb-5"
                >
                  {index + 1}
                </span>
                <h3 className="text-xl font-bold leading-7 text-charcoal">{title}</h3>
                <p className="mt-1 max-w-xs leading-7 text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
