function AppointmentCard({ patientName, doctorName, date, timeSlot, status }) {
  const statusClass = `status-pill status-${status.toLowerCase()}`

  return (
    <article className="appointment-card">
      <div className="appointment-card-header">
        <span className={statusClass}>{status}</span>
        <span className="appointment-meta">Appointment</span>
      </div>
      <div>
        <p className="muted-label">Patient</p>
        <p className="value-text">{patientName}</p>
      </div>
      <div>
        <p className="muted-label">Doctor</p>
        <p className="value-text">{doctorName}</p>
      </div>
      <div>
        <p className="muted-label">Date</p>
        <p className="value-text">{date}</p>
      </div>
      <div>
        <p className="muted-label">Time Slot</p>
        <p className="value-text">{timeSlot}</p>
      </div>
    </article>
  )
}

export default AppointmentCard
