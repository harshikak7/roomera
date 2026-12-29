const API_BASE = '/api/v1'

function getCsrfToken() {
  const match = document.cookie.match(
    /(?:^|;\s*)roomera_csrf=([^;]+)/
  )

  return match ? decodeURIComponent(match[1]) : ''
}

async function request(url, options = {}) {
  const response = await fetch(`${API_BASE}${url}`, {
    credentials: 'include',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.method && options.method !== 'GET'
        ? { 'X-CSRF-Token': getCsrfToken() }
        : {}),
      ...options.headers,
    },
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(
      data.detail || 'Something went wrong.'
    )
  }

  return data
}

export async function getChats() {
  return request('/chats')
}

export async function openChat(studentId) {
  return request(`/chats/${studentId}/open`, {
    method: 'POST',
    body: JSON.stringify({}),
  })
}

export async function getChatMessages(studentId) {
  return request(`/chats/${studentId}/messages`)
}

export function createChatSocket(studentId) {
  const protocol =
    window.location.protocol === 'https:' ? 'wss:' : 'ws:'

  return new WebSocket(
    `${protocol}//${window.location.host}/api/v1/chats/ws/${studentId}`
  )
}