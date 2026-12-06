
const API_BASE = '/api/v1'

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    credentials: 'include',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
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

    throw new Error(
      typeof message === 'string'
        ? message
        : 'Please check your details and try again.',
    )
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
