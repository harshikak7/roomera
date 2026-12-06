
const API_BASE = '/api/v1'

export async function requestAccess(payload) {
  const response = await fetch(
    `${API_BASE}/registration/request-access`,
    {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    },
  )

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const message = data.detail || 'Unable to submit your request.'

    throw new Error(
      typeof message === 'string'
        ? message
        : 'Please check your details and try again.',
    )
  }

  return data
}