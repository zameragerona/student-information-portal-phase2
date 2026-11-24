import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'

function Sidebar() {
  const navigate = useNavigate()
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setIsAdmin(false)
        return
      }

      try {
        const adminRef = doc(db, 'admins', user.uid)
        const adminSnapshot = await getDoc(adminRef)

        setIsAdmin(
          adminSnapshot.exists() &&
          adminSnapshot.data().role === 'admin'
        )
      } catch (error) {
        console.error('Error checking account role:', error)
        setIsAdmin(false)
      }
    })

    return () => unsubscribe()
  }, [])

  async function handleLogout() {
    const confirmLogout = window.confirm(
      'Are you sure you want to logout?'
    )

    if (!confirmLogout) return

    try {
      await signOut(auth)
      navigate('/login')
    } catch (error) {
      console.error('Logout failed:', error)
      alert('Logout failed. Please try again.')
    }
  }

  return (
    <aside className="sidebar">

      {/* LOGO */}
      <div className="logo">
        <div className="logo-icon">S</div>

        <div className="logo-text">
          <h2>SORSU</h2>
          <span>IT STUDENT PORTAL</span>
        </div>
      </div>


      {/* NAVIGATION */}
      <nav className="sidebar-nav">

        {isAdmin ? (
          <>
            <NavLink
              to="/admin"
              end
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="nav-icon" aria-hidden="true">
                ⌂
              </span>
              <span>Admin Dashboard</span>
            </NavLink>

            <NavLink
              to="/admin/students"
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="nav-icon" aria-hidden="true">
                ♟
              </span>
              <span>Student Management</span>
            </NavLink>

            <NavLink
              to="/admin/academics"
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="nav-icon" aria-hidden="true">
                ▤
              </span>
              <span>Academic Records</span>
            </NavLink>

            <NavLink
              to="/admin/schedule"
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="nav-icon" aria-hidden="true">
                ▦
              </span>
              <span>Schedule Management</span>
            </NavLink>

            <NavLink
              to="/admin/announcements"
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="nav-icon" aria-hidden="true">
                ♢
              </span>
              <span>Announcement Management</span>
            </NavLink>

            <NavLink
              to="/admin/settings"
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="nav-icon" aria-hidden="true">
                ⚙
              </span>
              <span>Account Settings</span>
            </NavLink>
          </>
        ) : (
          <>
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="nav-icon" aria-hidden="true">
                ⌂
              </span>
              <span>Dashboard</span>
            </NavLink>

            <NavLink
              to="/profile"
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="nav-icon" aria-hidden="true">
                ♟
              </span>
              <span>My Profile</span>
            </NavLink>

            <NavLink
              to="/academics"
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="nav-icon" aria-hidden="true">
                ▤
              </span>
              <span>Academic Records</span>
            </NavLink>

            <NavLink
              to="/schedule"
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="nav-icon" aria-hidden="true">
                ▦
              </span>
              <span>Class Schedule</span>
            </NavLink>

            <NavLink
              to="/announcements"
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="nav-icon" aria-hidden="true">
                ♢
              </span>
              <span>Announcements</span>
            </NavLink>
          </>
        )}

      </nav>


      {/* SIDEBAR BOTTOM */}
      <div className="sidebar-bottom">

        <div className="system-status">
          <span className="status-indicator"></span>
          <span>System Online</span>
        </div>

        <button
          type="button"
          className="logout-button"
          onClick={handleLogout}
        >
          <span
            className="logout-icon"
            aria-hidden="true"
          >
            ➜
          </span>

          <span>Logout</span>
        </button>

      </div>

    </aside>
  )
}

export default Sidebar