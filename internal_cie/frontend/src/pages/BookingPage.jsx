import { useEffect, useMemo, useState } from 'react'
import { fetchJson } from '../lib/api'

const initialForm = {
  patientName: '',
  doctorId: '',
  date: '',
  timeSlot: '',
  reason: '',
}

function BookingPage() {
  const [formData, setFormData] = useState(initialForm)
  const [selectedDoctor, setSelectedDoctor] = useState('')
  const [doctors, setDoctors] = useState([])
  const [status, setStatus] = useState('idle')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true

    async function loadDoctors() {
      try {
        const payload = await fetchJson('/api/v1/doctors')

        if (!active) {
          return
        }

        setDoctors(Array.isArray(payload.data) ? payload.data : [])
      } catch (requestError) {
        if (active) {
          setMessage(requestError.message || 'Unable to load doctors.')
        }
      }
    }

    loadDoctors()

    return () => {
      active = false
    }
  }, [])

  const selectedDoctorRecord = useMemo(
    () => doctors.find((doctor) => doctor.id === formData.doctorId),
    [doctors, formData.doctorId],
  )

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((currentForm) => ({
      ...currentForm,
      [name]: value,
    }))

    if (name === 'doctorId') {
      const nextDoctor = doctors.find((doctor) => doctor.id === value)
      setSelectedDoctor(nextDoctor?.name || '')
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (!formData.patientName || !formData.doctorId || !formData.date || !formData.timeSlot) {
      setStatus('error')
      setMessage('Please complete all required fields before submitting.')
      return
    }

    try {
      setStatus('loading')
      setMessage('Submitting appointment to the backend...')

      const payload = {
        patientId: `patient-${formData.patientName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        patientName: formData.patientName,
        doctorId: formData.doctorId,
        doctorName: selectedDoctorRecord?.name || '',
        date: formData.date,
        timeSlot: formData.timeSlot,
        status: 'pending',
        reason: formData.reason,
      }

      const response = await fetchJson('/api/v1/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      setStatus('success')
      setMessage(
        `${response.message} ${response.data.patientName} with ${response.data.doctorName} for ${response.data.date}.`,
      )
      setFormData(initialForm)
      setSelectedDoctor('')
    } catch (requestError) {
      setStatus('error')
      setMessage(requestError.message || 'Unable to submit booking.')
    }
  }

  return (
    <section className="booking-shell">
      <article className="section-panel booking-card booking-main">
        <div>
          <p className="eyebrow">Appointment intake</p>
          <h1 className="page-title">Booking Page</h1>
          <p className="page-lead">Create and review an appointment request.</p>
        </div>

        <form className="booking-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="patientName">Patient name</label>
            <input
              id="patientName"
              name="patientName"
              value={formData.patientName}
              onChange={handleChange}
              placeholder="Enter patient name"
            />
          </div>

          <div className="form-field">
            <label htmlFor="doctorId">Doctor</label>
            <select id="doctorId" name="doctorId" value={formData.doctorId} onChange={handleChange}>
              <option value="">Select a doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.name} - {doctor.specialisation}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="date">Date</label>
            <input
              id="date"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
            />
          </div>

          <div className="form-field">
            <label htmlFor="timeSlot">Time slot</label>
            <input
              id="timeSlot"
              name="timeSlot"
              value={formData.timeSlot}
              onChange={handleChange}
              placeholder="09:00 AM - 09:30 AM"
            />
          </div>

          <div className="form-field">
            <label htmlFor="reason">Reason for visit</label>
            <textarea
              id="reason"
              name="reason"
              rows="4"
              value={formData.reason}
              onChange={handleChange}
              placeholder="Brief reason for the appointment"
            />
          </div>

          <div className="form-actions">
            <button className="button-link primary" type="submit">
              Review booking
            </button>
            <span className={`status-badge ${status === 'error' ? 'danger' : 'subtle'}`}>
              {status === 'success'
                ? 'Booked'
                : status === 'loading'
                  ? 'Submitting'
                  : 'Draft only'}
            </span>
          </div>
        </form>

        {message ? (
          <div className={`status-banner ${status === 'error' ? 'error' : 'loading'}`}>{message}</div>
        ) : null}
      </article>

      <aside className="section-panel booking-card booking-preview">
        <p className="eyebrow">Live summary</p>
        <strong>{formData.patientName || 'Patient name will appear here'}</strong>
        <p className="page-lead">Selected doctor: {selectedDoctor || 'No doctor selected yet'}</p>
        <p className="page-lead">Date: {formData.date || 'Not chosen'}</p>
        <p className="page-lead">Time slot: {formData.timeSlot || 'Not chosen'}</p>
        <p className="page-lead">Reason: {formData.reason || 'Not added yet'}</p>

        <div className="summary-card">
          <p className="muted-label">Status</p>
          <p className="value-text">Pending review</p>
        </div>
      </aside>
    </section>
  )
}

export default BookingPage
