
const API_BASE = '/api/v1'

function getCookie(name) {
  const cookie = document.cookie
    .split('; ')
    .find((item) => item.startsWith(`${name}=`))

  return cookie ? decodeURIComponent(cookie.split('=').slice(1).join('=')) : null
}

async function apiRequest(endpoint, options = {}, requireCsrf = false) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  if (requireCsrf) {
    const csrfToken = getCookie('roomera_csrf')

    if (csrfToken) {
      headers['X-CSRF-Token'] = csrfToken
    }
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers,
  })

  if (response.status === 204) {
    return null
  }

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const message =
      data.detail ||
      data.message ||
      'Something went wrong. Please try again.'

    const error = new Error(
      typeof message === 'string'
        ? message
        : 'Please check your details and try again.',
    )

    error.status = response.status
    throw error
  }

  return data
}

export function requestOtp(email) {
  return apiRequest('/auth/request-otp', {
    method: 'POST',
    body: JSON.stringify({ email }),
  })
}

export function verifyOtp(challengeId, otp) {
  return apiRequest('/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({
      challenge_id: challengeId,
      otp,
    }),
  })
}

export async function refreshSession() {
  const csrfToken = getCookie('roomera_csrf')

  if (!csrfToken) {
    return false
  }

  try {
    await apiRequest('/auth/refresh', {
      method: 'POST',
    }, true)

    return true
  } catch {
    return false
  }
}

export async function getCurrentStudent() {
  try {
    return await apiRequest('/auth/me')
  } catch (error) {
    if (error.status !== 401) {
      throw error
    }

    const refreshed = await refreshSession()

    if (!refreshed) {
      throw error
    }

    return apiRequest('/auth/me')
  }
}

export function logoutStudent() {
  return apiRequest('/auth/logout', {
    method: 'POST',
  }, true)
}

export function getOnboardingStatus() {
  return apiRequest('/students/me/onboarding')
}