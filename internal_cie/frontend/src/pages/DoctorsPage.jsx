import { useEffect, useState } from 'react'

function DoctorsPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadDoctors() {
      try {
        setLoading(true)
        setError('')

        const response = await fetch('/api/v1/doctors', {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`Failed to load doctors (${response.status})`)
        }

        const payload = await response.json()
        setData(Array.isArray(payload.data) ? payload.data : [])
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'Unable to load doctor data.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadDoctors()

    return () => controller.abort()
  }, [])

  return (
    <section className="page-grid">
      <div>
        <h1 className="page-title">Doctors</h1>
      </div>

      {loading ? <div className="status-banner loading">Loading doctors...</div> : null}
      {error ? <div className="status-banner error">{error}</div> : null}

      {!loading && !error ? (
        <div className="card-grid">
          {data.map((doctor) => (
            <article className="doctor-card" key={doctor.id ?? doctor.email}>
              <h2 className="page-title">{doctor.name}</h2>
              <p className="page-lead">Specialisation: {doctor.specialisation}</p>
              <span
                className={`availability ${doctor.available ? 'available' : 'unavailable'}`}
              >
                {doctor.available ? 'Available' : 'Unavailable'}
              </span>
            </article>
          ))}
        </div>
      ) : null}

      {!loading && !error && data.length === 0 ? (
        <div className="status-banner loading">No doctors were returned by the API.</div>
      ) : null}
    </section>
  )
}

export default DoctorsPage
