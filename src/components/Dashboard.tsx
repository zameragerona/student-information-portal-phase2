
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { doc, getDoc } from 'firebase/firestore'
import { onAuthStateChanged } from 'firebase/auth'
import { auth, db } from '../firebase'

interface StudentData {
  studentId?: string
  fullName?: string
  email?: string
  course?: string
  major?: string
  yearLevel?: string
  block?: string
}

function Dashboard() {
  const [student, setStudent] = useState<StudentData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setStudent(null)
        setLoading(false)
        return
      }

      try {
        const studentRef = doc(db, 'students', user.uid)
        const studentSnapshot = await getDoc(studentRef)

        if (studentSnapshot.exists()) {
          setStudent(studentSnapshot.data() as StudentData)
        } else {
          setStudent(null)
        }
      } catch (error) {
        console.error('Error loading student information:', error)
        setStudent(null)
      } finally {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [])

  const fullName = student?.fullName?.trim() || 'Student'
  const firstName = fullName.split(/\s+/)[0]

  const initials = fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((name) => name.charAt(0).toUpperCase())
    .join('') || 'ST'

  const course = student?.course || 'Not Available'

  return (
    <>
      {/* TOPBAR */}
      <header className="topbar">
        <div>
          <p className="system-label">SORSU • BULAN CAMPUS</p>
          <h2>Student Dashboard</h2>
        </div>

        <div className="topbar-right">
          <div className="student-mini-profile">
            <div className="student-info">
              <h4>
                {loading ? 'Loading...' : fullName}
              </h4>
              <p>{loading ? 'Please wait...' : course}</p>
            </div>

            <div className="student-avatar">
              {loading ? 'ST' : initials}
            </div>
          </div>
        </div>
      </header>

      {/* DASHBOARD */}
      <section className="dashboard">

        {/* WELCOME SECTION */}
        <div className="welcome-card">
          <div className="welcome-content">
            <span className="tech-label">STUDENT PORTAL</span>

            <h1>
              Welcome, <span>{loading ? 'Student' : firstName}</span>!
            </h1>

            <p>
              Welcome to your SORSU IT Student Portal.
              Manage your academic information and stay updated.
            </p>
          </div>
        </div>

        {/* STUDENT INFORMATION CARDS */}
        <div className="stats-grid">

          <div className="stat-card">
            <div className="stat-icon">▤</div>
            <div>
              <p>Student ID</p>
              <h2>
                {loading ? 'Loading...' : student?.studentId || 'Not Available'}
              </h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">♙</div>
            <div>
              <p>Year Level</p>
              <h2>
                {loading ? 'Loading...' : student?.yearLevel || 'Not Available'}
              </h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">▣</div>
            <div>
              <p>Program</p>
              <h2>
                {loading ? 'Loading...' : course}
              </h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">●</div>
            <div>
              <p>Account Status</p>
              <h2 className="status-text">
                {loading ? 'Loading...' : 'Active'}
              </h2>
            </div>
          </div>

        </div>

        {/* DASHBOARD LOWER SECTION */}
        <div className="dashboard-grid">

          {/* ANNOUNCEMENTS */}
          <section className="panel">

            <div className="panel-header">
              <div>
                <p className="panel-label">LATEST UPDATES</p>
                <h2>Announcements</h2>
              </div>

              <Link to="/announcements" className="view-link">
                View All
              </Link>
            </div>

            <div className="announcement-list">

              <div className="announcement-item">
                <div className="announcement-number">01</div>
                <div>
                  <h3>Welcome to SORSU IT Student Portal</h3>
                  <p>
                    Stay updated with your academic information
                    and important announcements.
                  </p>
                </div>
              </div>

              <div className="announcement-item">
                <div className="announcement-number">02</div>
                <div>
                  <h3>Academic Updates</h3>
                  <p>
                    Check your academic records regularly
                    for the latest updates.
                  </p>
                </div>
              </div>

              <div className="announcement-item">
                <div className="announcement-number">03</div>
                <div>
                  <h3>Class Schedule</h3>
                  <p>
                    Visit the Class Schedule page to view
                    your class information.
                  </p>
                </div>
              </div>

            </div>
          </section>

          {/* QUICK ACCESS */}
          <section className="panel">

            <div className="panel-header">
              <div>
                <p className="panel-label">NAVIGATION</p>
                <h2>Quick Access</h2>
              </div>
            </div>

            <div className="quick-actions">

              <Link to="/profile" className="quick-action">
                <span>♙</span>
                <div>
                  <h3>My Profile</h3>
                  <p>View personal information</p>
                </div>
              </Link>

              <Link to="/academics" className="quick-action">
                <span>▤</span>
                <div>
                  <h3>Academic Records</h3>
                  <p>View academic information</p>
                </div>
              </Link>

              <Link to="/schedule" className="quick-action">
                <span>▦</span>
                <div>
                  <h3>Class Schedule</h3>
                  <p>Check your class schedule</p>
                </div>
              </Link>

              <Link to="/announcements" className="quick-action">
                <span>♢</span>
                <div>
                  <h3>Announcements</h3>
                  <p>Read the latest updates</p>
                </div>
              </Link>

            </div>
          </section>

        </div>

        {/* FOOTER */}
        <footer className="dashboard-footer">
          <p>
            © 2026 Sorsogon State University - Bulan Campus.
            All Rights Reserved.
          </p>
        </footer>

      </section>
    </>
  )
}

export default Dashboard
