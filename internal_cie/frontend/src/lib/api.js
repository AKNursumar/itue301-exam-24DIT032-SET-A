export async function fetchJson(path, options = {}) {
  const response = await fetch(path, options)

  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(payload.message || `Request failed with status ${response.status}`)
  }

  return payload
}
