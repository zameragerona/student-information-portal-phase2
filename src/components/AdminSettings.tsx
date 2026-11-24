import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'

interface AdminData {
  fullName?: string
  email?: string
  role?: string
}

function AdminSettings() {
  const [adminData, setAdminData] = useState<AdminData | null>(null)
  const [adminUid, setAdminUid] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setAdminData(null)
        setAdminUid('')
        setLoading(false)
        return
      }

      setAdminUid(user.uid)

      try {
        const adminRef = doc(db, 'admins', user.uid)
        const adminSnapshot = await getDoc(adminRef)

        if (adminSnapshot.exists()) {
          const data = adminSnapshot.data()

          setAdminData({
            fullName: data.fullName || '',
            email: data.email || user.email || '',
            role: data.role || 'admin',
          })
        } else {
          setAdminData({
            fullName: '',
            email: user.email || '',
            role: 'admin',
          })
        }
      } catch (error) {
        console.error('Error loading admin account:', error)

        setAdminData({
          fullName: '',
          email: user.email || '',
          role: 'admin',
        })
      } finally {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [])

  if (loading) {
    return (
      <section className="admin-settings-page">
        <div className="page-header">
          <p className="page-label">ADMIN ACCOUNT</p>
          <h1>Account Settings</h1>
          <p>Loading account information...</p>
        </div>
      </section>
    )
  }

  if (!adminData) {
    return (
      <section className="admin-settings-page">
        <div className="page-header">
          <p className="page-label">ADMIN ACCOUNT</p>
          <h1>Account Settings</h1>
          <p>Unable to load administrator information.</p>
        </div>
      </section>
    )
  }

  const displayName =
    adminData.fullName?.trim() || 'Administrator'

  const displayEmail =
    adminData.email?.trim() || 'Email not available'

  const displayRole =
    adminData.role?.trim() || 'admin'

  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((name) => name.charAt(0).toUpperCase())
    .join('')

  return (
    <section className="admin-settings-page">

      <div className="page-header">
        <p className="page-label">ADMIN ACCOUNT</p>
        <h1>Account Settings</h1>
        <p>
          View your administrator account information.
        </p>
      </div>

      {/* PROFILE CARD */}
      <section className="admin-settings-profile-card">

        <div className="admin-settings-avatar">
          {initials || 'A'}
        </div>

        <div className="admin-settings-profile-info">
          <span className="admin-settings-profile-label">
            ADMINISTRATOR ACCOUNT
          </span>

          <h2>{displayName}</h2>

          <p>{displayEmail}</p>
        </div>

        <div className="admin-settings-status">
          <span className="admin-settings-status-dot"></span>
          <span>Active</span>
        </div>

      </section>

      {/* ACCOUNT INFORMATION */}
      <section className="admin-settings-card">

        <div className="admin-settings-card-header">
          <div>
            <p className="admin-panel-label">
              ACCOUNT INFORMATION
            </p>

            <h2>Administrator Details</h2>
          </div>
        </div>

        <div className="admin-settings-details">

          <div className="admin-settings-detail">
            <span>FULL NAME</span>
            <strong>{displayName}</strong>
          </div>

          <div className="admin-settings-detail">
            <span>EMAIL ADDRESS</span>
            <strong>{displayEmail}</strong>
          </div>

          <div className="admin-settings-detail">
            <span>ACCOUNT ROLE</span>
            <strong className="admin-settings-role">
              {displayRole.toUpperCase()}
            </strong>
          </div>

          <div className="admin-settings-detail">
            <span>ACCOUNT STATUS</span>
            <strong className="admin-settings-active">
              ACTIVE
            </strong>
          </div>

        </div>

      </section>

      {/* SYSTEM INFORMATION */}
      <section className="admin-settings-card">

        <div className="admin-settings-card-header">
          <div>
            <p className="admin-panel-label">
              SYSTEM INFORMATION
            </p>

            <h2>Administrator Access</h2>
          </div>
        </div>

        <div className="admin-settings-system-info">

          <div>
            <span>USER ID</span>
            <p>{adminUid}</p>
          </div>

          <div>
            <span>ACCESS LEVEL</span>
            <p>Administrator</p>
          </div>

          <div>
            <span>ACCOUNT ACCESS</span>
            <p>Full Administrative Access</p>
          </div>

        </div>

      </section>

      <div className="admin-settings-note">
        <strong>Account Settings</strong>
        <p>
          Your administrator account information is managed
          through the system authentication and administrator
          records.
        </p>
      </div>

    </section>
  )
}

export default AdminSettings