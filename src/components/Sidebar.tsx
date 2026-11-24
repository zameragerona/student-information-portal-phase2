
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

    if (!confirmLogout) {
      return
    }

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
      <div className="logo">
        <div className="logo-icon">S</div>
        <div className="logo-text">
          <h2>SORSU</h2>
          <span>SORSU • BULAN CAMPUS</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {isAdmin ? (
          <NavLink
            to="/admin"
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            Admin Dashboard
          </NavLink>
        ) : (
          <>
            <NavLink
              to="/dashboard"
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              Dashboard
            </NavLink>

            <NavLink
              to="/profile"
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              My Profile
            </NavLink>

            <NavLink
              to="/academics"
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              Academics
            </NavLink>

            <NavLink
              to="/schedule"
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              Schedule
            </NavLink>

            <NavLink
              to="/announcements"
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              Announcements
            </NavLink>
          </>
        )}
      </nav>

      <button
        type="button"
        className="logout-button"
        onClick={handleLogout}
      >
        Logout
      </button>
    </aside>
  )
}

export default Sidebar
