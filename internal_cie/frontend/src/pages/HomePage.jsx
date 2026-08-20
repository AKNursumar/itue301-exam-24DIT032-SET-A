import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import AppointmentCard from '../components/AppointmentCard'
import { fetchJson } from '../lib/api'

function buildPatientLabel(patientId, index) {
  if (!patientId) {
    return `Walk-in Patient ${index + 1}`
  }

  return patientId.startsWith('patient-') ? `Patient ${patientId.slice(-3)}` : patientId
}

function HomePage() {
  const [doctors, setDoctors] = useState([])
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadDashboard() {
      try {
        setLoading(true)
        setError('')

        const [doctorPayload, appointmentPayload] = await Promise.all([
          fetchJson('/api/v1/doctors'),
          fetchJson('/api/v1/appointments'),
        ])

        if (!active) {
          return
        }

        setDoctors(Array.isArray(doctorPayload.data) ? doctorPayload.data : [])
        setAppointments(Array.isArray(appointmentPayload.data) ? appointmentPayload.data : [])
      } catch (requestError) {
        if (active) {
          setError(requestError.message || 'Unable to load dashboard data.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadDashboard()

    return () => {
      active = false
    }
  }, [])

  const metrics = useMemo(
    () => [
      { label: 'Doctors', value: doctors.length },
      { label: 'Appointments', value: appointments.length },
      {
        label: 'Available doctors',
        value: doctors.filter((doctor) => doctor.available).length,
      },
    ],
    [appointments.length, doctors],
  )

  const recentAppointments = appointments.slice(0, 3).map((appointment, index) => {
    return {
      patientName: appointment.patientName || buildPatientLabel(appointment.patientId, index),
      doctorName:
        appointment.doctorName ||
        doctors.find((doctor) => doctor.id === appointment.doctorId)?.name ||
        'Assigned doctor',
      date: appointment.date,
      timeSlot: appointment.timeSlot,
      status: appointment.status,
    }
  })

  return (
    <div className="page-grid">
      <section className="section-panel hero-card">
        <div className="hero-topline">
          <p className="eyebrow">MedCare Plus</p>
          <span className="status-badge online">Live clinic dashboard</span>
        </div>
        <h1 className="hero-title">Hospital Appointment System</h1>
        <p className="hero-copy">Clinic overview and booking access.</p>
        <div className="hero-actions">
          <Link className="button-link primary" to="/doctors">
            View Doctors
          </Link>
          <Link className="button-link secondary" to="/booking">
            Start Booking
          </Link>
        </div>
        <div className="metrics-grid">
          {metrics.map((metric) => (
            <div className="metric-card" key={metric.label}>
              <span className="muted-label">{metric.label}</span>
              <strong>{metric.value}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="section-panel dashboard-section">
        <div className="section-heading">
          <div>
            <h2 className="page-title">Today&apos;s appointments</h2>
          </div>
          {loading ? <span className="status-badge subtle">Refreshing</span> : null}
        </div>

        {error ? <div className="status-banner error">{error}</div> : null}

        {!loading && !error ? (
          <div className="card-grid">
            {recentAppointments.length > 0 ? (
              recentAppointments.map((appointment) => (
                <AppointmentCard
                  key={`${appointment.patientName}-${appointment.date}-${appointment.timeSlot}`}
                  {...appointment}
                />
              ))
            ) : (
              <div className="status-banner loading">No appointments have been booked yet.</div>
            )}
          </div>
        ) : null}
      </section>

      <section className="section-panel dashboard-section split-layout">
        <div>
          <h2 className="page-title">Service snapshot</h2>
        </div>

        <div className="stack-list">
          {doctors.slice(0, 3).map((doctor) => (
            <article className="stack-item" key={doctor.id}>
              <div>
                <p className="muted-label">Doctor</p>
                <p className="value-text">{doctor.name}</p>
              </div>
              <div>
                <p className="muted-label">Specialisation</p>
                <p className="value-text">{doctor.specialisation}</p>
              </div>
              <span className={`availability ${doctor.available ? 'available' : 'unavailable'}`}>
                {doctor.available ? 'Available now' : 'Currently unavailable'}
              </span>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}

export default HomePage
