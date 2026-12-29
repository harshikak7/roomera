const API_BASE = '/api/v1'

async function request(url) {
  const response = await fetch(`${API_BASE}${url}`, {
    credentials: 'include',
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.detail || 'Unable to load matches.')
  }

  return data
}

export async function getMatches() {
  return request('/discover/matches')
}

export async function getMatchDetails(matchId) {
  return request(`/discover/matches/${matchId}/details`)
}