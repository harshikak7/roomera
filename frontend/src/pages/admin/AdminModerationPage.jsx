
import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  LoaderCircle,
  MessageCircle,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react'

import {
  getAdminConversations,
  getAdminConversationMessages,
  getAdminReports,
  reviewAdminReport,
  getAdminLogs,
} from '../../services/chatService'

const TABS = [
  { id: 'reports', label: 'Reports', icon: AlertTriangle },
  { id: 'conversations', label: 'Conversations', icon: MessageCircle },
  { id: 'logs', label: 'Audit log', icon: FileText },
]

export default function AdminModerationPage() {
  const [tab, setTab] = useState('reports')

  const [reports, setReports] = useState([])
  const [conversations, setConversations] = useState([])
  const [logs, setLogs] = useState([])

  const [selectedConversation, setSelectedConversation] = useState(null)
  const [conversationMessages, setConversationMessages] = useState([])

  const [statusFilter, setStatusFilter] = useState('open')
  const [search, setSearch] = useState('')

  const [loading, setLoading] = useState(true)
  const [detailLoading, setDetailLoading] = useState(false)
  const [processingId, setProcessingId] = useState(null)

  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  // Load the currently selected tab.
  useEffect(() => {
    let cancelled = false

    async function loadCurrentTab() {
      try {
        if (tab === 'reports') {
          const data = await getAdminReports({
            status: statusFilter,
            limit: 50,
            offset: 0,
          })

          if (!cancelled) {
            setReports(data?.reports || [])
            setError('')
          }
        }

        if (tab === 'conversations') {
          const data = await getAdminConversations({
            limit: 50,
            offset: 0,
          })

          if (!cancelled) {
            setConversations(data?.conversations || [])
            setError('')
          }
        }

        if (tab === 'logs') {
          const data = await getAdminLogs({
            limit: 50,
            offset: 0,
          })

          if (!cancelled) {
            setLogs(data?.logs || [])
            setError('')
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Could not load moderation data.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadCurrentTab()

    return () => {
      cancelled = true
    }
  }, [tab, statusFilter])

  function changeTab(nextTab) {
    setLoading(true)
    setError('')
    setNotice('')
    setSelectedConversation(null)
    setConversationMessages([])
    setTab(nextTab)
  }

  async function handleSearch(event) {
    event.preventDefault()

    try {
      setLoading(true)
      setError('')

      const data = await getAdminConversations({
        search: search.trim(),
        limit: 50,
        offset: 0,
      })

      setConversations(data?.conversations || [])
    } catch (err) {
      setError(err.message || 'Could not search conversations.')
    } finally {
      setLoading(false)
    }
  }

  async function openConversation(conversation) {
    const conversationId =
      conversation.conversation_id || conversation.id

    try {
      setSelectedConversation(conversation)
      setConversationMessages([])
      setDetailLoading(true)
      setError('')

      const data = await getAdminConversationMessages(conversationId)

      setConversationMessages(data?.messages || [])
    } catch (err) {
      setError(err.message || 'Could not open conversation.')
    } finally {
      setDetailLoading(false)
    }
  }

  async function handleReportAction(report, action) {
    const details = window.prompt(
      action === 'delete_message'
        ? 'Add an optional moderation note:'
        : 'Add a note explaining this decision:'
    )

    if (details === null) return

    const reportId = report.id || report.report_id

    try {
      setProcessingId(reportId)
      setError('')
      setNotice('')

      await reviewAdminReport(reportId, {
        status: action === 'none' ? 'dismissed' : 'action_taken',
        action,
        details: details.trim() || null,
      })

      setNotice('Report review saved.')

      const data = await getAdminReports({
        status: statusFilter,
        limit: 50,
        offset: 0,
      })

      setReports(data?.reports || [])
    } catch (err) {
      setError(err.message || 'Could not update this report.')
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-[#77736D]">
            <ShieldCheck size={17} className="text-[#D9A800]" />
            Roomera administration
          </div>

          <h1 className="text-2xl font-semibold text-[#1C1B1A]">
            Chat moderation
          </h1>

          <p className="mt-1 text-sm text-[#77736D]">
            Review reports and maintain a safe student community.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#E8E2D9] bg-white px-4 py-3">
          <ShieldCheck size={19} className="text-[#287A52]" />
          <span className="text-sm font-medium text-[#1C1B1A]">
            Admin workspace
          </span>
        </div>
      </div>

      {/* TABS */}
      <div className="flex gap-2 overflow-x-auto border-b border-[#E8E2D9]">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => changeTab(id)}
            className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition ${
              tab === id
                ? 'border-[#D9A800] text-[#1C1B1A]'
                : 'border-transparent text-[#77736D] hover:text-[#1C1B1A]'
            }`}
          >
            <Icon size={17} />
            {label}
          </button>
        ))}
      </div>

      {/* FEEDBACK */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {notice}
        </div>
      )}

      {/* REPORTS */}
      {tab === 'reports' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-[#1C1B1A]">
                Reported messages
              </h2>

              <p className="text-sm text-[#77736D]">
                Review student-submitted reports.
              </p>
            </div>

            <select
              value={statusFilter}
              onChange={(event) => {
                setLoading(true)
                setStatusFilter(event.target.value)
              }}
              className="rounded-lg border border-[#E8E2D9] bg-white px-3 py-2 text-sm outline-none focus:border-[#D9A800]"
            >
              <option value="open">Open reports</option>
              <option value="reviewed">Reviewed</option>
              <option value="dismissed">Dismissed</option>
              <option value="action_taken">Action taken</option>
            </select>
          </div>

          {loading ? (
            <Loading />
          ) : reports.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="No reports in this category"
              description="Reports submitted by students will appear here."
            />
          ) : (
            <div className="space-y-3">
              {reports.map((report) => {
                const reportId = report.id || report.report_id

                return (
                  <ReportCard
                    key={reportId}
                    report={report}
                    processing={processingId === reportId}
                    onAction={handleReportAction}
                  />
                )
              })}
            </div>
          )}
        </section>
      )}

      {/* CONVERSATIONS */}
      {tab === 'conversations' && (
        <section className="space-y-4">
          <div>
            <h2 className="font-semibold text-[#1C1B1A]">
              Student conversations
            </h2>

            <p className="text-sm text-[#77736D]">
              Inspect a conversation when reviewing a moderation concern.
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#99948C]"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search student name..."
                className="w-full rounded-xl border border-[#E8E2D9] bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#D9A800]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-[#1C1B1A] px-5 text-sm font-medium text-white disabled:opacity-50"
            >
              Search
            </button>
          </form>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            {/* CONVERSATION LIST */}
            <div className="space-y-2">
              {loading ? (
                <Loading />
              ) : conversations.length === 0 ? (
                <EmptyState
                  icon={MessageCircle}
                  title="No conversations found"
                  description="Try another student name."
                />
              ) : (
                conversations.map((conversation) => {
                  const id =
                    conversation.conversation_id || conversation.id

                  const selectedId =
                    selectedConversation?.conversation_id ||
                    selectedConversation?.id

                  return (
                    <button
                      key={id}
                      onClick={() => openConversation(conversation)}
                      className={`w-full rounded-xl border p-4 text-left transition hover:border-[#D9A800] hover:bg-[#FFFDF8] ${
                        Number(selectedId) === Number(id)
                          ? 'border-[#D9A800] bg-[#FFFDF8]'
                          : 'border-[#E8E2D9] bg-white'
                      }`}
                    >
                      <p className="font-medium text-[#1C1B1A]">
                        {conversation.student_one?.full_name ||
                          conversation.student_1?.full_name ||
                          'Student'}{' '}
                        <span className="text-[#99948C]">and</span>{' '}
                        {conversation.student_two?.full_name ||
                          conversation.student_2?.full_name ||
                          'Student'}
                      </p>

                      <p className="mt-1 truncate text-xs text-[#77736D]">
                        {conversation.last_message || 'No messages'}
                      </p>

                      <p className="mt-2 text-[11px] text-[#99948C]">
                        Conversation #{id}
                      </p>
                    </button>
                  )
                })
              )}
            </div>

            {/* CONVERSATION DETAILS */}
            <div className="min-h-[300px] rounded-xl border border-[#E8E2D9] bg-white">
              {!selectedConversation ? (
                <div className="flex h-full min-h-[300px] flex-col items-center justify-center p-6 text-center">
                  <MessageCircle
                    size={30}
                    className="mb-3 text-[#D9A800]"
                  />

                  <p className="font-medium text-[#1C1B1A]">
                    Select a conversation
                  </p>

                  <p className="mt-1 text-sm text-[#77736D]">
                    Its messages will appear here.
                  </p>
                </div>
              ) : (
                <>
                  <div className="border-b border-[#E8E2D9] p-4">
                    <p className="font-semibold text-[#1C1B1A]">
                      Conversation details
                    </p>

                    <p className="text-xs text-[#77736D]">
                      Conversation #
                      {selectedConversation.conversation_id ||
                        selectedConversation.id}
                    </p>
                  </div>

                  <div className="max-h-[550px] space-y-3 overflow-y-auto bg-[#FAF7F2] p-4">
                    {detailLoading ? (
                      <Loading />
                    ) : conversationMessages.length === 0 ? (
                      <p className="py-8 text-center text-sm text-[#77736D]">
                        No messages in this conversation.
                      </p>
                    ) : (
                      conversationMessages.map((message) => (
                        <div
                          key={message.id}
                          className="rounded-xl border border-[#E8E2D9] bg-white p-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-[#1C1B1A]">
                              {message.sender_name ||
                                message.sender?.full_name ||
                                `Student #${message.sender_student_id}`}
                            </p>

                            <span className="text-[10px] text-[#99948C]">
                              {message.created_at
                                ? new Date(message.created_at).toLocaleString()
                                : ''}
                            </span>
                          </div>

                          {message.reply_to_message && (
                            <div className="mt-2 rounded-lg border-l-2 border-[#D9A800] bg-[#FAF7F2] px-3 py-2 text-xs text-[#77736D]">
                              {message.reply_to_message}
                            </div>
                          )}

                          <p className="mt-2 whitespace-pre-wrap break-words text-sm text-[#5E5C58]">
                            {message.message}
                          </p>

                          {message.edited_at && (
                            <p className="mt-1 text-[10px] text-[#99948C]">
                              Edited
                            </p>
                          )}

                          {message.deleted_at && (
                            <p className="mt-2 text-xs text-red-600">
                              Message deleted
                            </p>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </section>
      )}

      {/* AUDIT LOG */}
      {tab === 'logs' && (
        <section className="space-y-4">
          <div>
            <h2 className="font-semibold text-[#1C1B1A]">
              Moderation activity
            </h2>

            <p className="text-sm text-[#77736D]">
              A record of actions performed by administrators.
            </p>
          </div>

          {loading ? (
            <Loading />
          ) : logs.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No moderation activity yet"
              description="Actions recorded during report reviews will appear here."
            />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#E8E2D9] bg-white">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-[#FAF7F2] text-xs text-[#77736D]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Action</th>
                    <th className="px-4 py-3 font-medium">Admin ID</th>
                    <th className="px-4 py-3 font-medium">Conversation</th>
                    <th className="px-4 py-3 font-medium">Details</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                  </tr>
                </thead>

                <tbody>
                  {logs.map((log) => (
                    <tr
                      key={log.id}
                      className="border-t border-[#E8E2D9]"
                    >
                      <td className="px-4 py-3 font-medium text-[#1C1B1A]">
                        {log.action}
                      </td>

                      <td className="px-4 py-3 text-[#5E5C58]">
                        {log.admin_student_id}
                      </td>

                      <td className="px-4 py-3 text-[#5E5C58]">
                        {log.conversation_id ?? '—'}
                      </td>

                      <td className="max-w-[220px] px-4 py-3 text-[#77736D]">
                        {log.details || '—'}
                      </td>

                      <td className="px-4 py-3 text-xs text-[#77736D]">
                        {log.created_at
                          ? new Date(log.created_at).toLocaleString()
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  )
}

function ReportCard({ report, processing, onAction }) {
  const reportId = report.id || report.report_id

  return (
    <article className="rounded-xl border border-[#E8E2D9] bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <AlertTriangle size={16} className="text-[#D9A800]" />

            <span className="text-sm font-semibold text-[#1C1B1A]">
              Report #{reportId}
            </span>
          </div>

          <p className="mt-2 text-sm text-[#5E5C58]">
            <span className="font-medium">Reported by:</span>{' '}
            {report.reporter_name ||
              report.reporter?.full_name ||
              `Student #${report.reporter_student_id}`}
          </p>

          <p className="mt-1 text-sm text-[#5E5C58]">
            <span className="font-medium">Reported student:</span>{' '}
            {report.reported_student_name ||
              report.sender_name ||
              `Student #${report.sender_student_id}`}
          </p>
        </div>

        <span className="rounded-full bg-[#FAF7F2] px-3 py-1 text-xs font-medium text-[#77736D]">
          {report.status || 'open'}
        </span>
      </div>

      <div className="mt-4 rounded-lg bg-[#FAF7F2] p-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#77736D]">
          Report reason
        </p>

        <p className="mt-1 text-sm text-[#1C1B1A]">
          {report.reason || 'No reason provided'}
        </p>

        {report.details && (
          <p className="mt-2 text-sm text-[#5E5C58]">
            {report.details}
          </p>
        )}

        <div className="mt-3 border-t border-[#E8E2D9] pt-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#77736D]">
            Reported message
          </p>

          <p className="mt-1 whitespace-pre-wrap break-words text-sm text-[#1C1B1A]">
            {report.message || report.message_text || 'Message unavailable'}
          </p>
        </div>
      </div>

      {report.status === 'open' && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            disabled={processing}
            onClick={() => onAction(report, 'delete_message')}
            className="flex items-center gap-2 rounded-lg bg-[#1C1B1A] px-3 py-2 text-xs font-medium text-white disabled:opacity-50"
          >
            {processing ? (
              <LoaderCircle size={14} className="animate-spin" />
            ) : (
              <Trash2 size={14} />
            )}
            Delete message
          </button>

          <button
            disabled={processing}
            onClick={() => onAction(report, 'warning')}
            className="flex items-center gap-2 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs font-medium text-[#5E5C58] disabled:opacity-50"
          >
            <AlertTriangle size={14} />
            Issue warning
          </button>

          <button
            disabled={processing}
            onClick={() => onAction(report, 'none')}
            className="flex items-center gap-2 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs font-medium text-[#5E5C58] disabled:opacity-50"
          >
            <CheckCircle2 size={14} />
            Dismiss report
          </button>
        </div>
      )}
    </article>
  )
}

function Loading() {
  return (
    <div className="flex justify-center py-12">
      <LoaderCircle
        className="animate-spin text-[#D9A800]"
        size={24}
      />
    </div>
  )
}

function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="rounded-xl border border-[#E8E2D9] bg-white px-6 py-12 text-center">
      <Icon size={30} className="mx-auto mb-3 text-[#D9A800]" />

      <p className="font-medium text-[#1C1B1A]">{title}</p>

      <p className="mt-1 text-sm text-[#77736D]">
        {description}
      </p>
    </div>
  )
}
