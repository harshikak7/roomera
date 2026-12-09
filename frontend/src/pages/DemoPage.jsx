import { useMemo, useRef, useState } from 'react'
import Navbar from '../components/common/Navbar'
const cardColours = [
  '#F4E4B7',
  '#EAD8CB',
  '#DCE5D4',
  '#E8D3D0',
  '#D7E1E8',
  '#E9DFC9',
]

const interestsList = [
  'Music', 'Gaming', 'Gym', 'Books',
  'Cooking', 'Travel', 'Movies', 'Art',
  'Anime', 'Cricket', 'Photography', 'Dance',
]

const questions = [
  {
    question: 'Are you an early bird or a night owl?',
    options: ['Early bird', 'Night owl'],
  },
  {
    question: 'Would you rather a spotless room or a lived-in vibe?',
    options: ['Spotless', 'Lived-in'],
  },
  {
    question: 'How do you prefer to study?',
    options: ['Quiet and focused', 'With music or company'],
  },
  {
    question: 'Your ideal weekend?',
    options: ['Staying in', 'Going out'],
  },
  {
    question: 'How do you feel about sharing food?',
    options: ['Always happy to share', 'Ask me first!'],
  },
  {
    question: 'What matters most in a roommate?',
    options: ['Personal space', 'Doing things together'],
  },
]

const sampleProfiles = [
  {
    id: 1,
    name: 'Meera',
    age: 19,
    gender: 'Female',
    course: 'BBA · Year 1',
    bio: 'A little chaotic, always up for good music.',
    interests: ['Art', 'Thrifting', 'Indie music'],
    colour: '#EAD8CB',
    match: 82,
    mutualLike: false,
  },
  {
    id: 2,
    name: 'Ananya',
    age: 20,
    gender: 'Female',
    course: 'BSc IT · Year 2',
    bio: 'Coffee enthusiast and organised chaos lover.',
    interests: ['Books', 'Gaming', 'Movies'],
    colour: '#DCE5D4',
    match: 76,
    mutualLike: false,
  },
  {
    id: 3,
    name: 'Riya',
    age: 21,
    gender: 'Female',
    course: 'BCom · Year 3',
    bio: 'Love cooking, long conversations and cosy spaces.',
    interests: ['Cooking', 'Travel', 'Music'],
    colour: '#D7E1E8',
    match: 89,
    mutualLike: true,
  },
  {
    id: 4,
    name: 'Aisha',
    age: 20,
    gender: 'Female',
    course: 'BA Psychology · Year 2',
    bio: 'Creative soul who loves a peaceful room.',
    interests: ['Art', 'Books', 'Photography'],
    colour: '#E9DFC9',
    match: 73,
    mutualLike: false,
  },
  {
    id: 5,
    name: 'Arjun',
    age: 20,
    gender: 'Male',
    course: 'BSc IT · Year 2',
    bio: 'Gym, gaming and late-night conversations.',
    interests: ['Gym', 'Gaming', 'Cricket'],
    colour: '#DCE5D4',
    match: 81,
    mutualLike: false,
  },
  {
    id: 6,
    name: 'Kabir',
    age: 21,
    gender: 'Male',
    course: 'BCom · Year 3',
    bio: 'Music lover. Clean space, clear mind.',
    interests: ['Music', 'Books', 'Travel'],
    colour: '#EAD8CB',
    match: 77,
    mutualLike: false,
  },
  {
    id: 7,
    name: 'Dev',
    age: 19,
    gender: 'Male',
    course: 'BBA · Year 1',
    bio: 'Always looking for the next adventure.',
    interests: ['Movies', 'Gaming', 'Dance'],
    colour: '#D7E1E8',
    match: 88,
    mutualLike: true,
  },
  {
    id: 8,
    name: 'Neil',
    age: 22,
    gender: 'Male',
    course: 'BSc · Year 3',
    bio: 'Quiet, friendly and a little obsessed with books.',
    interests: ['Books', 'Gym', 'Cooking'],
    colour: '#E9DFC9',
    match: 74,
    mutualLike: false,
  },
]

const initialProfile = {
  firstName: '',
  gender: '',
  age: '20',
  course: '',
  bio: '',
  colour: cardColours[0],
  interests: [],
}

function getInitials(name) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function ProgressBar({ current, total }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-[#E8E2D9]">
      <div
        className="h-full rounded-full bg-marigold transition-all duration-300"
        style={{ width: `${(current / total) * 100}%` }}
      />
    </div>
  )
}


function ProfileStage({ profile, setProfile, onContinue }) {
  const toggleInterest = (interest) => {
    setProfile((previous) => {
      const exists = previous.interests.includes(interest)

      if (exists) {
        return {
          ...previous,
          interests: previous.interests.filter((item) => item !== interest),
        }
      }

      if (previous.interests.length >= 4) return previous

      return {
        ...previous,
        interests: [...previous.interests, interest],
      }
    })
  }

  const canContinue =
    profile.firstName.trim().length >= 2 &&
    profile.gender &&
    profile.course.trim() &&
    profile.interests.length > 0

  return (
    <div className="mx-auto w-full max-w-[560px]">
      <p className="text-sm font-semibold text-muted">LET'S GET TO KNOW YOU</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
        Build your card
      </h1>
      <p className="mt-2 text-sm text-muted">
        This is what others see when you show up in their deck.
      </p>

      <div className="mt-7 rounded-[28px] border border-roomera-border bg-white p-5 sm:p-8">
        <label className="text-sm font-semibold">Card colour</label>
        <div className="mt-3 flex flex-wrap gap-3">
          {cardColours.map((colour) => (
            <button
              key={colour}
              type="button"
              aria-label={`Choose card colour ${colour}`}
              onClick={() => setProfile((p) => ({ ...p, colour }))}
              className={`h-10 w-10 rounded-full border-2 border-white shadow-[0_0_0_1px_#E8E2D9] transition ${
                profile.colour === colour
                  ? 'scale-105 ring-2 ring-charcoal ring-offset-2'
                  : ''
              }`}
              style={{ backgroundColor: colour }}
            />
          ))}
        </div>

        <div className="mt-6">
          <label className="text-sm font-semibold">I am</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {['Male', 'Female', 'Other'].map((gender) => (
              <button
                key={gender}
                type="button"
                onClick={() => setProfile((p) => ({ ...p, gender }))}
                className={`rounded-full border px-4 py-2 text-sm transition ${
                  profile.gender === gender
                    ? 'border-charcoal bg-charcoal text-white'
                    : 'border-roomera-border bg-white hover:bg-cream'
                }`}
              >
                {gender}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            You'll only be shown roommates of the same gender.
            Choose Other to see everyone in this demo.
          </p>
        </div>

        <div className="mt-5 grid gap-4">
          <div>
            <label className="text-sm font-semibold">First name</label>
            <input
              value={profile.firstName}
              onChange={(e) =>
                setProfile((p) => ({ ...p, firstName: e.target.value }))
              }
              placeholder="e.g. Riya"
              maxLength={40}
              className="mt-2 w-full rounded-control border border-roomera-border bg-cream px-4 py-3 outline-none transition focus:border-charcoal"
            />
          </div>

          <div>
            <label className="text-sm font-semibold">Age</label>
            <input
              type="number"
              min="16"
              max="60"
              value={profile.age}
              onChange={(e) =>
                setProfile((p) => ({ ...p, age: e.target.value }))
              }
              className="mt-2 w-full rounded-control border border-roomera-border bg-cream px-4 py-3 outline-none focus:border-charcoal"
            />
          </div>

          <div>
            <label className="text-sm font-semibold">Course & year</label>
            <input
              value={profile.course}
              onChange={(e) =>
                setProfile((p) => ({ ...p, course: e.target.value }))
              }
              placeholder="e.g. BBA · Year 2"
              maxLength={70}
              className="mt-2 w-full rounded-control border border-roomera-border bg-cream px-4 py-3 outline-none focus:border-charcoal"
            />
          </div>

          <div>
            <label className="text-sm font-semibold">One-liner about you</label>
            <textarea
              value={profile.bio}
              onChange={(e) =>
                setProfile((p) => ({ ...p, bio: e.target.value }))
              }
              placeholder="Chaotic good, loves chai..."
              maxLength={120}
              rows={2}
              className="mt-2 w-full resize-y rounded-control border border-roomera-border bg-cream px-4 py-3 outline-none focus:border-charcoal"
            />
            <p className="mt-1 text-right text-xs text-muted">
              {profile.bio.length}/120
            </p>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold">Pick up to 4 interests</label>
            <span className="text-xs text-muted">
              {profile.interests.length}/4
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {interestsList.map((interest) => {
              const selected = profile.interests.includes(interest)

              return (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleInterest(interest)}
                  className={`rounded-full border px-4 py-2 text-sm transition ${
                    selected
                      ? 'border-charcoal bg-charcoal text-white'
                      : 'border-roomera-border bg-white hover:bg-cream'
                  }`}
                >
                  {interest}
                </button>
              )
            })}
          </div>
        </div>

        <button
          type="button"
          disabled={!canContinue}
          onClick={onContinue}
          className="mt-7 w-full rounded-full bg-marigold px-6 py-4 font-bold text-charcoal shadow-[0_3px_0_#D9A800] transition hover:bg-marigold-hover disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
        >
          Continue →
        </button>
      </div>
    </div>
  )
}

function QuestionsStage({ answers, setAnswers, onFinish }) {
  const [current, setCurrent] = useState(0)
  const question = questions[current]

  const chooseAnswer = (answer) => {
    setAnswers((previous) => ({ ...previous, [current]: answer }))

    if (current === questions.length - 1) {
      onFinish()
    } else {
      setCurrent((previous) => previous + 1)
    }
  }

  return (
    <div className="mx-auto w-full max-w-[720px] pt-3">
      <ProgressBar current={current + 1} total={questions.length} />

      <p className="mt-8 text-sm font-bold uppercase tracking-wide text-muted">
        Question {current + 1} of {questions.length}
      </p>

      <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
        {question.question}
      </h1>

      <div className="mt-8 grid gap-3">
        {question.options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => chooseAnswer(option)}
            className={`rounded-[24px] border bg-white px-6 py-6 text-left text-lg font-semibold transition hover:border-charcoal hover:shadow-sm ${
              answers[current] === option
                ? 'border-charcoal'
                : 'border-roomera-border'
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="mt-7 flex items-center justify-between">
        <button
          type="button"
          disabled={current === 0}
          onClick={() => setCurrent((previous) => previous - 1)}
          className="text-sm font-semibold text-muted hover:text-charcoal disabled:opacity-30"
        >
          ← Previous
        </button>
        <span className="text-xs text-muted">Just for fun · No wrong answers</span>
      </div>
    </div>
  )
}

function RoommateCard({ person, onSwipe }) {
  const [dragX, setDragX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [leaving, setLeaving] = useState(false)

  const startX = useRef(0)
  const startTime = useRef(0)
  const cardRef = useRef(null)

  const handlePointerDown = (event) => {
    if (leaving) return

    startX.current = event.clientX
    startTime.current = Date.now()
    setDragging(true)

    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handlePointerMove = (event) => {
    if (!dragging || leaving) return

    setDragX(event.clientX - startX.current)
  }

  const handlePointerUp = () => {
    if (!dragging || leaving) return

    setDragging(false)

    const distance = dragX
    const elapsed = Math.max(Date.now() - startTime.current, 1)
    const velocity = Math.abs(distance) / elapsed

    if (Math.abs(distance) > 100 || (Math.abs(distance) > 35 && velocity > 0.6)) {
      const direction = distance > 0 ? 'yes' : 'pass'

      setLeaving(true)
      setDragX(distance > 0 ? 600 : -600)

      window.setTimeout(() => {
        onSwipe(direction)
      }, 180)
    } else {
      setDragX(0)
    }
  }

  const handlePointerCancel = () => {
    setDragging(false)
    setDragX(0)
  }

  const rotation = dragX * 0.035
  const yesOpacity = Math.min(Math.max(dragX / 100, 0), 1)
  const passOpacity = Math.min(Math.max(-dragX / 100, 0), 1)

  return (
    <div
      ref={cardRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      className={`relative w-full max-w-[350px] overflow-hidden rounded-[28px] bg-white shadow-[0_16px_35px_rgba(28,27,26,0.10)] select-none ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      style={{
        transform: `translateX(${dragX}px) rotate(${rotation}deg)`,
        transition: dragging
          ? 'none'
          : 'transform 180ms ease-out',
        touchAction: 'pan-y',
      }}
    >
      {/* Swipe indicators */}
      <div
        className="pointer-events-none absolute left-5 top-5 z-10 -rotate-12 rounded-lg border-[3px] border-[#269B59] px-4 py-1 text-2xl font-extrabold text-[#269B59]"
        style={{ opacity: yesOpacity }}
      >
        YES
      </div>

      <div
        className="pointer-events-none absolute right-5 top-5 z-10 rotate-12 rounded-lg border-[3px] border-[#E34B4B] px-4 py-1 text-2xl font-extrabold text-[#E34B4B]"
        style={{ opacity: passOpacity }}
      >
        PASS
      </div>

      {/* Profile colour / avatar */}
      <div
        className="flex aspect-[1/0.85] items-center justify-center"
        style={{ backgroundColor: person.colour }}
      >
        <span className="text-7xl font-extrabold tracking-tight text-black/20">
          {getInitials(person.name)}
        </span>
      </div>

      {/* Profile details */}
      <div className="p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold">
            {person.name}, {person.age}
          </h2>

          <span className="shrink-0 rounded-full bg-cream px-3 py-1.5 text-xs font-bold">
            {person.match}% match
          </span>
        </div>

        <p className="mt-1 text-sm text-muted">
          {person.course}
        </p>

        <p className="mt-3 text-sm leading-relaxed text-muted">
          {person.bio}
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          {person.interests.map((interest) => (
            <span
              key={interest}
              className="rounded-full border border-roomera-border px-3 py-1.5 text-xs"
            >
              {interest}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}


function DiscoverStage({ profile, deck, deckIndex, setDeckIndex, onMatch }) {
  const person = deck[deckIndex]

  const swipe = (action) => {
    if (!person) return

    if (action === 'yes' && person.mutualLike) {
      onMatch(person)
      return
    }

    setDeckIndex((previous) => previous + 1)
  }

  if (!person) {
    return (
      <div className="mx-auto max-w-lg rounded-[28px] border border-roomera-border bg-white p-8 text-center">
        <div className="text-5xl">♡</div>
        <h2 className="mt-4 text-2xl font-bold">You've seen everyone!</h2>
        <p className="mt-2 text-sm text-muted">
          That's the end of this sample deck. Try the demo again to explore more.
        </p>
        <button
          onClick={() => setDeckIndex(0)}
          className="mt-6 rounded-full bg-marigold px-7 py-3 font-bold shadow-[0_3px_0_#D9A800]"
        >
          Start again
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-[900px]">
      <div className="mb-7 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-muted">YOUR ROOMMATE DECK</p>
          <h1 className="mt-1 text-3xl font-bold">Meet your matches.</h1>
        </div>
        <span className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-muted">
          {deckIndex + 1} of {deck.length}
        </span>
      </div>

      <div className="flex flex-col items-center">
        <div className="flex w-full justify-center overflow-hidden px-2">
  <RoommateCard person={person} onSwipe={swipe} />
</div>

        <div className="mt-7 flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => swipe('pass')}
            aria-label="Pass on this profile"
            className="flex h-16 w-16 items-center justify-center rounded-full border border-roomera-border bg-white text-3xl transition hover:bg-cream"
          >
            ×
          </button>
          <button
            type="button"
            onClick={() => swipe('yes')}
            aria-label="Like this profile"
            className="flex h-16 w-16 items-center justify-center rounded-full bg-marigold text-3xl shadow-[0_3px_0_#D9A800] transition hover:bg-marigold-hover"
          >
            ✓
          </button>
        </div>

        <p className="mt-5 text-center text-xs text-muted">
          Swipe right for Yes · Swipe left to Pass · Or tap the buttons
        </p>
        <p className="mt-2 text-xs text-muted">
          Showing {profile.gender === 'Other' ? 'all genders' : `${profile.gender.toLowerCase()} roommates`} in this demo
        </p>
      </div>
    </div>
  )
}

function MatchStage({ person, onChat, onBack }) {
  return (
    <div className="mx-auto flex min-h-[65vh] w-full max-w-lg flex-col items-center justify-center text-center">
      <div
        className="flex h-32 w-32 items-center justify-center rounded-full text-5xl font-extrabold text-black/30"
        style={{ backgroundColor: person.colour }}
      >
        {getInitials(person.name)}
      </div>
      <p className="mt-7 text-sm font-bold uppercase tracking-widest text-muted">
        It's a match!
      </p>
      <h1 className="mt-2 text-4xl font-bold">
        You and {person.name} said yes.
      </h1>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
        Looks like you could make great roommates. Why not say hello?
      </p>
      <button
        onClick={onChat}
        className="mt-8 w-full max-w-xs rounded-full bg-marigold px-7 py-4 font-bold shadow-[0_3px_0_#D9A800]"
      >
        Say hello →
      </button>
      <button
        onClick={onBack}
        className="mt-5 text-sm font-semibold text-muted hover:text-charcoal"
      >
        Back to swiping
      </button>
    </div>
  )
}

function ChatStage({ person, onBack }) {
  const [messages, setMessages] = useState([
    {
      id: 1,
      from: 'them',
      text: `Hi! Looks like we would make good roommates.`,
    },
  ])
  const [draft, setDraft] = useState('')

  const sendMessage = (event) => {
    event.preventDefault()
    const message = draft.trim()
    if (!message) return

    setMessages((previous) => [
      ...previous,
      { id: Date.now(), from: 'you', text: message },
    ])
    setDraft('')
  }

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-[560px] flex-col overflow-hidden rounded-[28px] border border-roomera-border bg-white shadow-sm">
      <div className="border-b border-roomera-border px-5 py-5 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold text-black/40" style={{ backgroundColor: person.colour }}>
          {getInitials(person.name)}
        </div>
        <h1 className="mt-2 text-lg font-bold">{person.name}</h1>
        <p className="text-xs text-muted">Your demo match</p>
      </div>

      <div className="flex flex-1 flex-col gap-3 overflow-y-auto bg-cream/60 p-5">
        <p className="py-2 text-center text-xs text-muted">
          This is a sample conversation.
        </p>
        {messages.map((message) => (
          <div
            key={message.id}
            className={`max-w-[85%] rounded-[20px] px-4 py-3 text-sm leading-relaxed ${
              message.from === 'you'
                ? 'ml-auto rounded-br-sm bg-marigold text-charcoal'
                : 'mr-auto rounded-bl-sm border border-roomera-border bg-white'
            }`}
          >
            {message.text}
          </div>
        ))}
      </div>

      <form onSubmit={sendMessage} className="border-t border-roomera-border p-4">
        <div className="flex gap-2">
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Write a message..."
            maxLength={300}
            className="min-w-0 flex-1 rounded-control border border-roomera-border bg-cream px-4 py-3 text-sm outline-none focus:border-charcoal"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="rounded-full bg-marigold px-6 py-3 text-sm font-bold shadow-[0_3px_0_#D9A800] disabled:opacity-50 disabled:shadow-none"
          >
            Send
          </button>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 w-full text-center text-sm font-semibold text-muted hover:text-charcoal"
        >
          Back to swiping
        </button>
      </form>
    </div>
  )
}

export default function DemoPage() {
  const [stage, setStage] = useState('profile')
  const [profile, setProfile] = useState(initialProfile)
  const [answers, setAnswers] = useState({})
  const [deckIndex, setDeckIndex] = useState(0)
  const [matchedPerson, setMatchedPerson] = useState(null)

  const deck = useMemo(() => {
    if (profile.gender === 'Other') return sampleProfiles

    return sampleProfiles.filter(
      (person) => person.gender === profile.gender,
    )
  }, [profile.gender])

  const finishQuestions = () => {
    setDeckIndex(0)
    setStage('discover')
  }

  const startAgain = () => {
    setProfile(initialProfile)
    setAnswers({})
    setDeckIndex(0)
    setMatchedPerson(null)
    setStage('profile')
  }

  return (
    
    <main className="min-h-screen bg-cream px-4 py-5 text-charcoal sm:px-8 sm:py-7">
      <div className="mx-auto max-w-6xl">
        <Navbar />


        <div className="pb-12 pt-8 sm:pt-12">
          {stage === 'profile' && (
            <ProfileStage
              profile={profile}
              setProfile={setProfile}
              onContinue={() => setStage('questions')}
            />
          )}

          {stage === 'questions' && (
            <QuestionsStage
              answers={answers}
              setAnswers={setAnswers}
              onFinish={finishQuestions}
            />
          )}

          {stage === 'discover' && (
            <DiscoverStage
              profile={profile}
              deck={deck}
              deckIndex={deckIndex}
              setDeckIndex={setDeckIndex}
              onMatch={(person) => {
                setMatchedPerson(person)
                setStage('match')
              }}
            />
          )}

          {stage === 'match' && matchedPerson && (
            <MatchStage
              person={matchedPerson}
              onChat={() => setStage('chat')}
              onBack={() => setStage('discover')}
            />
          )}

          {stage === 'chat' && matchedPerson && (
            <ChatStage
              person={matchedPerson}
              onBack={() => setStage('discover')}
            />
          )}
        </div>

        <footer className="border-t border-roomera-border pt-5 text-center">
          <p className="text-xs text-muted">
            You're exploring Roomera's interactive demo. Sample profiles and messages are not real students.
          </p>
          <button
            type="button"
            onClick={startAgain}
            className="mt-3 text-xs font-semibold text-muted underline underline-offset-4 hover:text-charcoal"
          >
            Restart demo
          </button>
        </footer>
      </div>
    </main>
  )
}
