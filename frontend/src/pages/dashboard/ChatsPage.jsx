
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  LoaderCircle,
  MessageCircle,
  Pencil,
  Reply,
  Send,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react'

import {
  getChats,
  getChatMessages,
  openChat,
  createChatSocket,
  reportChatMessage,
} from '../../services/chatService'

const STARTERS = [
  'Hey! How has your day been?',
  'What are you studying this semester?',
  'What made you choose this college?',
  'What do you usually like doing after classes?',
]

export default function ChatsPage() {
  const { studentId } = useParams()
  const navigate = useNavigate()

  const activeId = studentId ? Number(studentId) : null

  const [chats, setChats] = useState([])
  const [messages, setMessages] = useState([])
  const [messagesForStudentId, setMessagesForStudentId] = useState(null)
  const [currentStudentId, setCurrentStudentId] = useState(null)

  const [text, setText] = useState('')
  const [replyingTo, setReplyingTo] = useState(null)
  const [editingMessage, setEditingMessage] = useState(null)

  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [socketStatus, setSocketStatus] = useState('connecting')

  const socketRef = useRef(null)
  const bottomRef = useRef(null)
  const reconnectCount = useRef(0)

  // Loading is derived from whether this conversation has loaded.
  const messagesLoading =
    Boolean(activeId) && messagesForStudentId !== activeId

  const visibleMessages =
    messagesForStudentId === activeId ? messages : []

  const selectedStudent =
    chats.find(
      (item) => Number(item.student?.id) === activeId
    )?.student || null

  const loadChats = useCallback(async () => {
    try {
      const data = await getChats()
      setChats(data?.conversations || [])
    } catch (err) {
      setError(err.message || 'Could not load conversations.')
    }
  }, [])

  // Initial inbox load.
  useEffect(() => {
    let cancelled = false

    async function loadInbox() {
      try {
        const data = await getChats()

        if (!cancelled) {
          setChats(data?.conversations || [])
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

    loadInbox()

    return () => {
      cancelled = true
    }
  }, [])

  // Load the selected conversation.
  // No synchronous state updates are performed when this effect starts.
  useEffect(() => {
    if (!activeId) return

    let cancelled = false

    async function loadConversation() {
      try {
        await openChat(activeId)

        if (cancelled) return

        const data = await getChatMessages(activeId)

        if (cancelled) return

        setMessages(data?.messages || [])
        setCurrentStudentId(
          data?.current_student_id != null
            ? Number(data.current_student_id)
            : null
        )
        setMessagesForStudentId(activeId)
        setError('')

        await loadChats()
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Could not load this conversation.')
        }
      }
    }

    loadConversation()

    return () => {
      cancelled = true
    }
  }, [activeId, loadChats])

  // WebSocket connection and live message updates.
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
          const incoming = payload.data

          if (
            payload.type === 'message' ||
            payload.type === 'message_replied'
          ) {
            if (!incoming) return

            setMessagesForStudentId(activeId)

            setMessages((previous) => {
              if (previous.some((item) => item.id === incoming.id)) {
                return previous
              }

              return [...previous, incoming]
            })

            loadChats()
          }

          if (
            payload.type === 'message_edited' &&
            incoming
          ) {
            setMessages((previous) =>
              previous.map((item) =>
                item.id === incoming.id ? incoming : item
              )
            )
          }

          if (
            payload.type === 'message_deleted' &&
            incoming
          ) {
            setMessages((previous) =>
              previous.map((item) =>
                item.id === incoming.id ? incoming : item
              )
            )
          }

          if (payload.type === 'error') {
            setError(payload.message || 'A chat error occurred.')
          }
        } catch (err) {
          console.error('Invalid chat event:', err)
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

  function handleStarter(starter) {
    setText(starter)
  }

  function handleReply(message) {
    if (message.deleted_at) return

    setEditingMessage(null)
    setReplyingTo(message)
    setText('')
  }

  function handleEdit(message) {
    if (message.deleted_at) return

    setReplyingTo(null)
    setEditingMessage(message)
    setText(message.message || '')
  }

  function cancelComposerAction() {
    setReplyingTo(null)
    setEditingMessage(null)
    setText('')
  }

  function sendMessage(event) {
    event.preventDefault()

    const message = text.trim()
    const socket = socketRef.current

    if (!message || sending) return

    if (!socket || socket.readyState !== WebSocket.OPEN) {
      setError('Chat is reconnecting. Please try again.')
      return
    }

    try {
      setSending(true)
      setError('')

      if (editingMessage) {
        socket.send(
          JSON.stringify({
            type: 'edit',
            message_id: editingMessage.id,
            message,
          })
        )
      } else if (replyingTo) {
        socket.send(
          JSON.stringify({
            type: 'reply',
            message,
            reply_to_message_id: replyingTo.id,
          })
        )
      } else {
        socket.send(
          JSON.stringify({
            type: 'message',
            message,
          })
        )
      }

      setText('')
      setReplyingTo(null)
      setEditingMessage(null)
    } catch (err) {
      setError(err.message || 'Could not send message.')
    } finally {
      setSending(false)
    }
  }

  function deleteMessage(message) {
    if (!window.confirm('Delete this message?')) return

    const socket = socketRef.current

    if (!socket || socket.readyState !== WebSocket.OPEN) {
      setError('Chat is reconnecting. Please try again.')
      return
    }

    socket.send(
      JSON.stringify({
        type: 'delete',
        message_id: message.id,
      })
    )
  }

  async function reportMessage(message) {
    const reason = window.prompt(
      'Why are you reporting this message?'
    )

    if (!reason?.trim()) return

    try {
      await reportChatMessage(message.id, {
        reason: reason.trim(),
      })

      window.alert('Your report has been submitted.')
    } catch (err) {
      setError(err.message || 'Could not submit report.')
    }
  }

  function openConversation(id) {
    navigate(`/dashboard/chats/${id}`)
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoaderCircle
          className="animate-spin text-[#D9A800]"
          size={25}
        />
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

              <p className="font-medium text-[#1C1B1A]">
                No conversations yet
              </p>

              <p className="mt-1 text-sm text-[#77736D]">
                Your mutual matches will appear here.
              </p>

              <button
                onClick={() => navigate('/dashboard/discover')}
                className="mt-4 rounded-lg bg-[#1C1B1A] px-4 py-2 text-sm font-medium text-white"
              >
                Discover roommates
              </button>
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
                <Avatar name={chat.student.full_name} />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#1C1B1A]">
                    {chat.student.full_name}
                  </p>

                  <p className="truncate text-xs text-[#77736D]">
                    {chat.last_message || 'Start a conversation'}
                  </p>
                </div>

                {chat.unread_count > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FACC15] px-1 text-xs font-semibold text-[#1C1B1A]">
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

              <Avatar name={selectedStudent.full_name} />

              <div className="min-w-0 flex-1">
                <p className="font-semibold text-[#1C1B1A]">
                  {selectedStudent.full_name}
                </p>

                <p className="text-xs text-[#77736D]">
                  {selectedStudent.course || 'Roomera match'}
                </p>
              </div>

              <span className="flex items-center gap-1.5 text-xs text-[#77736D]">
                <span
                  className={`h-2 w-2 rounded-full ${
                    socketStatus === 'connected'
                      ? 'bg-[#287A52]'
                      : 'bg-[#D9A800]'
                  }`}
                />
                {socketStatus === 'connected' ? 'Live' : 'Reconnecting'}
              </span>
            </header>

            <div className="flex-1 space-y-4 overflow-y-auto bg-[#FAF7F2] p-4 sm:p-6">
              {messagesLoading && (
                <div className="flex justify-center py-8">
                  <LoaderCircle
                    className="animate-spin text-[#D9A800]"
                    size={22}
                  />
                </div>
              )}

              {!messagesLoading && !visibleMessages.length && (
                <div className="mx-auto max-w-md py-10 text-center">
                  <p className="font-medium text-[#1C1B1A]">
                    Say hello!
                  </p>

                  <p className="mt-1 text-sm text-[#77736D]">
                    Start getting to know your potential roommate.
                  </p>

                  <div className="mt-6 space-y-2">
                    {STARTERS.map((starter) => (
                      <button
                        key={starter}
                        onClick={() => handleStarter(starter)}
                        className="block w-full rounded-xl border border-[#E8E2D9] bg-white px-4 py-3 text-left text-sm text-[#5E5C58] transition hover:border-[#D9A800] hover:bg-[#FFFDF8]"
                      >
                        {starter}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {visibleMessages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  currentStudentId={currentStudentId}
                  onReply={handleReply}
                  onEdit={handleEdit}
                  onDelete={deleteMessage}
                  onReport={reportMessage}
                />
              ))}

              <div ref={bottomRef} />
            </div>

            {error && (
              <div className="border-t border-[#E8E2D9] px-4 py-2 text-sm text-red-600">
                {error}
              </div>
            )}

            {(replyingTo || editingMessage) && (
              <div className="flex items-center gap-3 border-t border-[#E8E2D9] bg-[#FFFDF8] px-4 py-3">
                {replyingTo ? (
                  <Reply size={17} className="shrink-0 text-[#D9A800]" />
                ) : (
                  <Pencil size={17} className="shrink-0 text-[#D9A800]" />
                )}

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#1C1B1A]">
                    {replyingTo ? 'Replying to message' : 'Editing message'}
                  </p>

                  <p className="truncate text-xs text-[#77736D]">
                    {replyingTo?.message || editingMessage?.message}
                  </p>
                </div>

                <button
                  onClick={cancelComposerAction}
                  className="rounded-lg p-1 text-[#77736D] hover:bg-[#F3E6D3]"
                >
                  <X size={17} />
                </button>
              </div>
            )}

            <form
              onSubmit={sendMessage}
              className="flex items-center gap-3 border-t border-[#E8E2D9] p-4"
            >
              <input
                value={text}
                onChange={(event) => setText(event.target.value)}
                maxLength={2000}
                placeholder={
                  editingMessage
                    ? 'Edit your message...'
                    : 'Write a message...'
                }
                className="min-w-0 flex-1 rounded-xl border border-[#E8E2D9] bg-[#FAF7F2] px-4 py-3 text-sm outline-none focus:border-[#D9A800]"
              />

              <button
                type="submit"
                disabled={!text.trim() || sending || messagesLoading}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1C1B1A] text-white disabled:opacity-40"
              >
                {sending ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : editingMessage ? (
                  <Check size={17} />
                ) : (
                  <Send size={17} />
                )}
              </button>
            </form>
          </>
        )}
      </main>
    </div>
  )
}

function Avatar({ name }) {
  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F3E6D3] font-semibold text-[#1C1B1A]">
      {name?.charAt(0)?.toUpperCase() || '?'}
    </div>
  )
}

function MessageBubble({
  message,
  currentStudentId,
  onReply,
  onEdit,
  onDelete,
  onReport,
}) {
  const mine =
    currentStudentId != null &&
    Number(message.sender_student_id) === Number(currentStudentId)

  const deleted = Boolean(message.deleted_at)

  return (
    <div className={`group flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`relative max-w-[85%] rounded-2xl px-4 py-3 text-sm sm:max-w-[75%] ${
          mine
            ? 'rounded-br-sm bg-[#1C1B1A] text-white'
            : 'rounded-bl-sm border border-[#E8E2D9] bg-white text-[#1C1B1A]'
        }`}
      >
        {message.reply_to_message && (
          <div
            className={`mb-2 rounded-lg border-l-2 px-3 py-2 text-xs ${
              mine
                ? 'border-[#FACC15] bg-white/10 text-white/75'
                : 'border-[#D9A800] bg-[#FAF7F2] text-[#77736D]'
            }`}
          >
            {message.reply_to_message}
          </div>
        )}

        <p className={`whitespace-pre-wrap break-words ${deleted ? 'italic opacity-60' : ''}`}>
          {message.message}
        </p>

        <div className="mt-1 flex items-center justify-end gap-2">
          {message.edited_at && !deleted && (
            <span className={`text-[10px] ${mine ? 'text-white/50' : 'text-[#99948C]'}`}>
              Edited
            </span>
          )}

          <span
            className={`text-[10px] ${
              mine ? 'text-white/60' : 'text-[#99948C]'
            }`}
          >
            {message.created_at
              ? new Date(message.created_at).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : ''}
          </span>

          {mine && message.read_at && (
            <Check size={12} className="text-[#FACC15]" />
          )}
        </div>

        {!deleted && (
          <div className="absolute -top-3 right-1 hidden items-center gap-1 rounded-lg border border-[#E8E2D9] bg-white p-1 shadow-sm group-hover:flex group-focus-within:flex">
            <ActionButton title="Reply" onClick={() => onReply(message)}>
              <Reply size={14} />
            </ActionButton>

            {mine ? (
              <>
                <ActionButton title="Edit" onClick={() => onEdit(message)}>
                  <Pencil size={14} />
                </ActionButton>

                <ActionButton title="Delete" onClick={() => onDelete(message)}>
                  <Trash2 size={14} />
                </ActionButton>
              </>
            ) : (
              <ActionButton title="Report" onClick={() => onReport(message)}>
                <ShieldAlert size={14} />
              </ActionButton>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function ActionButton({ children, title, onClick }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className="rounded-md p-1.5 text-[#77736D] hover:bg-[#FAF7F2] hover:text-[#1C1B1A]"
    >
      {children}
    </button>
  )
}
