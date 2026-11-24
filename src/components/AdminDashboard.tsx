
import { useEffect, useState } from 'react'
import {
  collection,
  doc,
  getDocs,
  getDoc,
} from 'firebase/firestore'
import { onAuthStateChanged } from 'firebase/auth'
import { Link } from 'react-router-dom'
import { auth, db } from '../firebase'

interface Student {
  major?: string
  yearLevel?: string
}

function AdminDashboard() {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setIsAdmin(false)
        setLoading(false)
        return
      }

      try {
        const adminRef = doc(db, 'admins', user.uid)
        const adminSnapshot = await getDoc(adminRef)

        if (
          !adminSnapshot.exists() ||
          adminSnapshot.data().role !== 'admin'
        ) {
          setIsAdmin(false)
          setLoading(false)
          return
        }

        setIsAdmin(true)

        const studentsSnapshot = await getDocs(
          collection(db, 'students')
        )

        const studentList = studentsSnapshot.docs.map((studentDoc) =>
          studentDoc.data()
        ) as Student[]

        setStudents(studentList)
      } catch (error) {
        console.error('Error loading admin dashboard:', error)
        setError('Unable to load dashboard information.')
      } finally {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [])

  const totalStudents = students.length

  const networkingStudents = students.filter(
    (student) =>
      student.major?.toLowerCase().includes('network')
  ).length

  const webStudents = students.filter(
    (student) =>
      student.major?.toLowerCase().includes('web') ||
      student.major?.toLowerCase().includes('mobile')
  ).length

  const firstYear = students.filter(
    (student) => student.yearLevel === '1st Year'
  ).length

  const secondYear = students.filter(
    (student) => student.yearLevel === '2nd Year'
  ).length

  const thirdYear = students.filter(
    (student) => student.yearLevel === '3rd Year'
  ).length

  const fourthYear = students.filter(
    (student) => student.yearLevel === '4th Year'
  ).length

  if (loading) {
    return (
      <section className="admin-page">
        <p>Loading administrator dashboard...</p>
      </section>
    )
  }

  if (!isAdmin) {
    return (
      <section className="admin-page">
        <h1>Access Denied</h1>
        <p>You do not have administrator permissions.</p>
      </section>
    )
  }

  return (
    <section className="admin-page">

      {/* PAGE HEADER */}
      <div className="page-header">
        <p className="page-label">ADMINISTRATION</p>
        <h1>Admin Dashboard</h1>
        <p>
          Monitor and manage the SORSU Student Information Portal.
        </p>
      </div>

      {error && (
        <p className="admin-error">
          {error}
        </p>
      )}

      {/* SUMMARY CARDS */}
      <div className="admin-dashboard-stats">

        <div className="admin-dashboard-card">
          <div className="admin-dashboard-card-icon">
            ♟
          </div>

          <div>
            <span>Total Students</span>
            <h2>{totalStudents}</h2>
          </div>
        </div>

        <div className="admin-dashboard-card">
          <div className="admin-dashboard-card-icon">
            ◈
          </div>

          <div>
            <span>Networking</span>
            <h2>{networkingStudents}</h2>
          </div>
        </div>

        <div className="admin-dashboard-card">
          <div className="admin-dashboard-card-icon">
            ◇
          </div>

          <div>
            <span>Web Development</span>
            <h2>{webStudents}</h2>
          </div>
        </div>

      </div>

      {/* YEAR LEVEL OVERVIEW */}
      <div className="admin-dashboard-panel">
        <div className="admin-dashboard-panel-header">
          <div>
            <p className="admin-panel-label">
              STUDENT OVERVIEW
            </p>

            <h2>Students by Year Level</h2>
          </div>
        </div>

        <div className="admin-year-grid">

          <div className="admin-year-card">
            <span>1ST YEAR</span>
            <strong>{firstYear}</strong>
            <p>Students</p>
          </div>

          <div className="admin-year-card">
            <span>2ND YEAR</span>
            <strong>{secondYear}</strong>
            <p>Students</p>
          </div>

          <div className="admin-year-card">
            <span>3RD YEAR</span>
            <strong>{thirdYear}</strong>
            <p>Students</p>
          </div>

          <div className="admin-year-card">
            <span>4TH YEAR</span>
            <strong>{fourthYear}</strong>
            <p>Students</p>
          </div>

        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div className="admin-dashboard-panel">
        <div className="admin-dashboard-panel-header">
          <div>
            <p className="admin-panel-label">
              MANAGEMENT
            </p>

            <h2>Quick Actions</h2>
          </div>
        </div>

        <div className="admin-quick-actions">

          <Link
            to="/admin/students"
            className="admin-quick-action"
          >
            <div className="admin-quick-icon">♟</div>

            <div>
              <h3>Student Management</h3>
              <p>
                View, search, edit, and manage student records.
              </p>
            </div>

            <span className="admin-action-arrow">→</span>
          </Link>

          <Link
            to="/admin/academics"
            className="admin-quick-action"
          >
            <div className="admin-quick-icon">▤</div>

            <div>
              <h3>Academic Records</h3>
              <p>
                Access and manage student academic records.
              </p>
            </div>

            <span className="admin-action-arrow">→</span>
          </Link>

          <Link
            to="/admin/schedule"
            className="admin-quick-action"
          >
            <div className="admin-quick-icon">▦</div>

            <div>
              <h3>Schedule Management</h3>
              <p>
                View and manage class schedules.
              </p>
            </div>

            <span className="admin-action-arrow">→</span>
          </Link>

          <Link
            to="/admin/announcements"
            className="admin-quick-action"
          >
            <div className="admin-quick-icon">♢</div>

            <div>
              <h3>Announcement Management</h3>
              <p>
                Create and manage portal announcements.
              </p>
            </div>

            <span className="admin-action-arrow">→</span>
          </Link>

          <Link
            to="/admin/settings"
            className="admin-quick-action"
          >
            <div className="admin-quick-icon">⚙</div>

            <div>
              <h3>Account Settings</h3>
              <p>
                Manage your administrator account settings.
              </p>
            </div>

            <span className="admin-action-arrow">→</span>
          </Link>

        </div>
      </div>

    </section>
  )
}

export default AdminDashboard
