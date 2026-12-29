
const API_BASE = '/api/v1'

function getCsrfToken() {
  const cookie = document.cookie
    .split('; ')
    .find((item) => item.startsWith('roomera_csrf='))

  return cookie ? decodeURIComponent(cookie.split('=').slice(1).join('=')) : ''
}

async function handleResponse(response, fallbackMessage) {
  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const detail = Array.isArray(data.detail)
      ? data.detail.map((item) => item.msg).join(', ')
      : data.detail

    throw new Error(detail || fallbackMessage)
  }

  return data
}

export async function getRoommateCandidates({
  search = '',
  limit = 12,
  offset = 0,
} = {}) {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  })

  if (search.trim()) {
    params.set('search', search.trim())
  }

  const response = await fetch(
    `${API_BASE}/discover/roommates?${params.toString()}`,
    {
      method: 'GET',
      credentials: 'include',
    },
  )

  return handleResponse(
    response,
    'Unable to load roommate suggestions.',
  )
}

export async function submitRoommateInteraction({
  targetStudentId,
  action,
}) {
  const csrfToken = getCsrfToken()

  if (!csrfToken) {
    throw new Error('Security token missing. Please refresh the page and try again.')
  }

  const response = await fetch(`${API_BASE}/discover/interactions`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': csrfToken,
    },
    body: JSON.stringify({
      target_student_id: targetStudentId,
      action,
    }),
  })

  return handleResponse(
    response,
    'Unable to save your response. Please try again.',
  )
}
