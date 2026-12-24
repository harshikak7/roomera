
const API_BASE = '/api/v1'

function getCsrfToken() {
  const cookie = document.cookie
    .split('; ')
    .find((item) => item.startsWith('roomera_csrf='))

  return cookie ? decodeURIComponent(cookie.split('=').slice(1).join('=')) : ''
}

async function request(endpoint, options = {}) {
  const isMutation = options.method && options.method !== 'GET'

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  if (isMutation) {
    const csrfToken = getCsrfToken()

    if (csrfToken) {
      headers['X-CSRF-Token'] = csrfToken
    }
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const detail = Array.isArray(data.detail)
      ? data.detail.map((item) => item.msg).join(', ')
      : data.detail

    throw new Error(detail || 'Something went wrong. Please try again.')
  }

  return data
}

export function getMyStudentData() {
  return request('/students/me')
}

export function saveMyProfile(payload) {
  return request('/students/me/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export function saveMyPreferences(payload) {
  return request('/students/me/preferences', {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function saveMyAnswers(answers) {
  return request('/students/me/answers', {
    method: 'PUT',
    body: JSON.stringify({ answers }),
  })
}

export function getOnboardingStatus() {
  return request('/students/me/onboarding')
}
