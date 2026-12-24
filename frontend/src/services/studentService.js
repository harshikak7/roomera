const API_BASE = '/api/v1'

export async function getOnboardingStatus() {
  const response = await fetch(
    `${API_BASE}/students/me/onboarding`,
    {
      method: 'GET',
      credentials: 'include',
    },
  )

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(
      data.detail || 'Unable to load your onboarding status.',
    )
  }

  return data
}