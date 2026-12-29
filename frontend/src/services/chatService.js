const API_BASE = '/api/v1/chats'

function getCookie(name) {
  const prefix = `${name}=`
  const item = document.cookie
    .split('; ')
    .find((cookie) => cookie.startsWith(prefix))

  return item ? decodeURIComponent(item.slice(prefix.length)) : ''
}

async function request(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase()

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrfToken = getCookie('roomera_csrf')
    if (csrfToken) headers['X-CSRF-Token'] = csrfToken
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    method,
    headers,
    credentials: 'include',
  })

  const data = response.status === 204
    ? null
    : await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      data?.detail || data?.message || 'Something went wrong.'
    )
  }

  return data
}

// Student chat APIs

export function getChats() {
  return request('')
}

export function openChat(studentId) {
  return request(`/${studentId}/open`, {
    method: 'POST',
  })
}

export function getChatMessages(studentId) {
  return request(`/${studentId}/messages`)
}

export function reportChatMessage(messageId, payload) {
  return request(`/messages/${messageId}/report`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function createChatSocket(studentId) {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  const host = window.location.host

  return new WebSocket(
    `${protocol}//${host}/api/v1/chats/ws/${studentId}`
  )
}

// Admin moderation APIs

export function getAdminConversations(params = {}) {
  const query = new URLSearchParams(params).toString()
  return request(`/admin/conversations${query ? `?${query}` : ''}`)
}

export function getAdminConversationMessages(conversationId) {
  return request(`/admin/conversations/${conversationId}/messages`)
}

export function getAdminReports(params = {}) {
  const query = new URLSearchParams(params).toString()
  return request(`/admin/reports${query ? `?${query}` : ''}`)
}

export function reviewAdminReport(reportId, payload) {
  return request(`/admin/reports/${reportId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export function getAdminLogs(params = {}) {
  const query = new URLSearchParams(params).toString()
  return request(`/admin/logs${query ? `?${query}` : ''}`)
}