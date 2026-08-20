import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Home' },
  { to: '/doctors', label: 'Doctors' },
  { to: '/booking', label: 'Booking' },
]

function NavBar() {
  return (
    <header className="nav-shell toolbar">
      <div>
        <p className="brand">MedCare Plus</p>
        <p className="page-lead">Hospital Appointment System</p>
      </div>
      <nav className="nav-links" aria-label="Primary navigation">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}

export default NavBar
