
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  LoaderCircle,
  MessageCircle,
  Send,
} from 'lucide-react'

import {
  getChats,
  getChatMessages,
  openChat,
  createChatSocket,
} from '../../services/chatService'

import { getMyStudentData } from '../../services/onboardingService'

export default function ChatsPage() {
  const { studentId } = useParams()
  const navigate = useNavigate()

  const [chats, setChats] = useState([])
  const [messages, setMessages] = useState([])
  const [messagesForStudentId, setMessagesForStudentId] = useState(null)
  const [currentStudentId, setCurrentStudentId] = useState(null)
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [socketStatus, setSocketStatus] = useState('connecting')

  const socketRef = useRef(null)
  const bottomRef = useRef(null)
  const reconnectCount = useRef(0)

  const activeId = studentId ? Number(studentId) : null

  // Derive the selected student from the current chats.
  const selectedStudent =
    chats.find(
      (item) => Number(item.student.id) === activeId
    )?.student || null

  // Only show messages belonging to the currently selected conversation.
  const visibleMessages =
    messagesForStudentId === activeId ? messages : []

  const loadChats = useCallback(async () => {
    try {
      const data = await getChats()
      setChats(data.conversations || [])
    } catch (err) {
      setError(err.message || 'Could not load conversations.')
    }
  }, [])

  // Load the inbox.
  useEffect(() => {
    let cancelled = false

    async function loadInitialChats() {
      try {
        const data = await getChats()

        if (!cancelled) {
          setChats(data.conversations || [])
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Could not load conversations.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadInitialChats()

    return () => {
      cancelled = true
    }
  }, [])

  // Get the logged-in student's numeric database ID.
  // This does not modify or depend on the authentication context.
  useEffect(() => {
    let cancelled = false

    async function loadCurrentStudent() {
      try {
        const data = await getMyStudentData()

        const id =
          data?.id ??
          data?.student?.id ??
          data?.data?.id ??
          data?.student_id ??
          data?.profile?.student_id

        if (!cancelled && id != null) {
          setCurrentStudentId(Number(id))
        }
      } catch (err) {
        console.error('Could not load current student ID:', err)
      }
    }

    loadCurrentStudent()

    return () => {
      cancelled = true
    }
  }, [])

  // Load the selected conversation.
  useEffect(() => {
    if (!activeId) return

    let cancelled = false

    async function loadConversation() {
      try {
        setMessagesLoading(true)
        setError('')

        await openChat(activeId)

        const data = await getChatMessages(activeId)

        if (!cancelled) {
          setMessages(data.messages || [])
          setMessagesForStudentId(activeId)
          await loadChats()
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Could not load this conversation.')
        }
      } finally {
        if (!cancelled) {
          setMessagesLoading(false)
        }
      }
    }

    loadConversation()

    return () => {
      cancelled = true
    }
  }, [activeId, loadChats])

  // WebSocket connection and automatic reconnection.
  useEffect(() => {
    if (!activeId) return

    let stopped = false
    let reconnectTimer

    function connect() {
      if (stopped) return

      const socket = createChatSocket(activeId)
      socketRef.current = socket

      socket.onopen = () => {
        reconnectCount.current = 0
        setSocketStatus('connected')
      }

      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data)

          if (payload.type === 'message') {
            const incoming = payload.data

            setMessagesForStudentId(activeId)

            setMessages((previous) => {
              if (previous.some((item) => item.id === incoming.id)) {
                return previous
              }

              return [...previous, incoming]
            })

            loadChats()
          }

          if (payload.type === 'error') {
            setError(payload.message || 'A chat error occurred.')
          }
        } catch (err) {
          console.error('Invalid chat message received:', err)
        }
      }

      socket.onerror = () => {
        setSocketStatus('disconnected')
      }

      socket.onclose = () => {
        setSocketStatus('disconnected')

        if (!stopped) {
          const delay = Math.min(
            1000 * (2 ** reconnectCount.current),
            15000
          )

          reconnectCount.current += 1
          reconnectTimer = setTimeout(connect, delay)
        }
      }
    }

    connect()

    return () => {
      stopped = true
      clearTimeout(reconnectTimer)

      if (socketRef.current) {
        socketRef.current.onclose = null
        socketRef.current.close()
        socketRef.current = null
      }
    }
  }, [activeId, loadChats])

  // Scroll to the latest message.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: 'smooth',
    })
  }, [visibleMessages])

  async function sendMessage(event) {
    event.preventDefault()

    const message = text.trim()

    if (!message || sending) return

    const socket = socketRef.current

    if (!socket || socket.readyState !== WebSocket.OPEN) {
      setError('Chat is reconnecting. Please try again.')
      return
    }

    try {
      setSending(true)
      setError('')

      socket.send(JSON.stringify({ message }))
      setText('')
    } catch (err) {
      setError(err.message || 'Could not send message.')
    } finally {
      setSending(false)
    }
  }

  function openConversation(id) {
    navigate(`/dashboard/chats/${id}`)
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoaderCircle className="animate-spin" />
      </div>
    )
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-150px)] max-w-6xl overflow-hidden rounded-2xl border border-[#E8E2D9] bg-white">

      {/* INBOX */}

      <aside
        className={`w-full shrink-0 border-r border-[#E8E2D9] sm:w-80 ${
          activeId ? 'hidden sm:block' : 'block'
        }`}
      >
        <div className="border-b border-[#E8E2D9] p-5">
          <h1 className="text-xl font-semibold text-[#1C1B1A]">
            My Chats
          </h1>

          <p className="mt-1 text-sm text-[#77736D]">
            Your roommate conversations
          </p>
        </div>

        <div className="overflow-y-auto">
          {!chats.length ? (
            <div className="p-8 text-center">
              <MessageCircle
                className="mx-auto mb-3 text-[#D9A800]"
                size={30}
              />

              <p className="font-medium">
                No conversations yet
              </p>

              <p className="mt-1 text-sm text-[#77736D]">
                Your mutual matches will appear here.
              </p>
            </div>
          ) : (
            chats.map((chat) => (
              <button
                key={chat.conversation_id}
                onClick={() => openConversation(chat.student.id)}
                className={`flex w-full items-center gap-3 border-b border-[#E8E2D9] p-4 text-left transition hover:bg-[#FAF7F2] ${
                  activeId === Number(chat.student.id)
                    ? 'bg-[#FAF7F2]'
                    : ''
                }`}
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F3E6D3] font-semibold">
                  {chat.student.full_name?.charAt(0)}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#1C1B1A]">
                    {chat.student.full_name}
                  </p>

                  <p className="truncate text-xs text-[#77736D]">
                    {chat.last_message || 'Start a conversation'}
                  </p>
                </div>

                {chat.unread_count > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FACC15] px-1 text-xs font-semibold">
                    {chat.unread_count}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      </aside>

      {/* CONVERSATION */}

      <main
        className={`min-w-0 flex-1 flex-col ${
          activeId ? 'flex' : 'hidden sm:flex'
        }`}
      >
        {!activeId || !selectedStudent ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <MessageCircle
              size={38}
              className="mb-4 text-[#D9A800]"
            />

            <h2 className="font-semibold text-[#1C1B1A]">
              Your conversations
            </h2>

            <p className="mt-1 text-sm text-[#77736D]">
              Select a match to start chatting.
            </p>
          </div>
        ) : (
          <>
            <header className="flex items-center gap-3 border-b border-[#E8E2D9] p-4">
              <button
                className="sm:hidden"
                onClick={() => navigate('/dashboard/chats')}
              >
                <ArrowLeft size={20} />
              </button>

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F3E6D3] font-semibold">
                {selectedStudent.full_name?.charAt(0)}
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-semibold text-[#1C1B1A]">
                  {selectedStudent.full_name}
                </p>

                <p className="text-xs text-[#77736D]">
                  {selectedStudent.course}
                </p>
              </div>

              <span className="text-xs text-[#77736D]">
                {socketStatus === 'connected'
                  ? 'Live'
                  : 'Reconnecting...'}
              </span>
            </header>

            <div className="flex-1 space-y-4 overflow-y-auto bg-[#FAF7F2] p-4 sm:p-6">
              {messagesLoading && !visibleMessages.length && (
                <div className="flex justify-center py-8">
                  <LoaderCircle
                    className="animate-spin text-[#D9A800]"
                    size={22}
                  />
                </div>
              )}

              {!messagesLoading && !visibleMessages.length && (
                <div className="py-10 text-center">
                  <p className="font-medium text-[#1C1B1A]">
                    Say hello!
                  </p>

                  <p className="mt-1 text-sm text-[#77736D]">
                    Start getting to know your potential roommate.
                  </p>
                </div>
              )}

              {visibleMessages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  currentStudentId={currentStudentId}
                />
              ))}

              <div ref={bottomRef} />
            </div>

            {error && (
              <p className="border-t border-[#E8E2D9] px-4 py-2 text-sm text-red-600">
                {error}
              </p>
            )}

            <form
              onSubmit={sendMessage}
              className="flex items-center gap-3 border-t border-[#E8E2D9] p-4"
            >
              <input
                value={text}
                onChange={(event) => setText(event.target.value)}
                maxLength={2000}
                placeholder="Write a message..."
                className="min-w-0 flex-1 rounded-xl border border-[#E8E2D9] bg-[#FAF7F2] px-4 py-3 text-sm outline-none focus:border-[#D9A800]"
              />

              <button
                type="submit"
                disabled={!text.trim() || sending}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1C1B1A] text-white disabled:opacity-40"
              >
                <Send size={17} />
              </button>
            </form>
          </>
        )}
      </main>
    </div>
  )
}

function MessageBubble({ message, currentStudentId }) {
  const mine =
    currentStudentId != null &&
    Number(message.sender_student_id) === Number(currentStudentId)

  return (
    <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
          mine
            ? 'rounded-br-sm bg-[#1C1B1A] text-white'
            : 'rounded-bl-sm border border-[#E8E2D9] bg-white text-[#1C1B1A]'
        }`}
      >
        <p className="whitespace-pre-wrap break-words">
          {message.message}
        </p>

        <p
          className={`mt-1 text-[10px] ${
            mine ? 'text-white/60' : 'text-[#99948C]'
          }`}
        >
          {new Date(message.created_at).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>
    </div>
  )
}
