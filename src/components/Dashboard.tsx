import { useEffect, useState } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { onAuthStateChanged } from 'firebase/auth'
import { auth, db } from '../firebase'

function Dashboard() {
  const [studentName, setStudentName] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setStudentName('')
        setLoading(false)
        return
      }

      try {
        const studentRef = doc(db, 'students', user.uid)
        const studentSnapshot = await getDoc(studentRef)

        if (studentSnapshot.exists()) {
          const studentData = studentSnapshot.data()
          const fullName = studentData.fullName || ''
const firstName = fullName.trim().split(' ')[0]

setStudentName(firstName)
        }
      } catch (error) {
        console.error('Error loading student name:', error)
      } finally {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [])

  return (
    <section className="dashboard">
      <div className="dashboard-header">
        <div>
          <p className="dashboard-label">STUDENT PORTAL</p>

          <h1>
            {loading
              ? 'Welcome to SORSU'
              : studentName
                ? `Welcome, ${studentName}!`
                : 'Welcome to SORSU'}
          </h1>

          <p className="dashboard-subtitle">
            Sorsogon State University – Bulan Campus
          </p>
        </div>
      </div>

      <div className="dashboard-cards">
        <div className="dashboard-card">
          <span className="card-label">PROFILE</span>
          <h2>My Profile</h2>
          <p>View and manage your student information.</p>
        </div>

        <div className="dashboard-card">
          <span className="card-label">ACADEMICS</span>
          <h2>Academic Records</h2>
          <p>View your academic information and records.</p>
        </div>

        <div className="dashboard-card">
          <span className="card-label">SCHEDULE</span>
          <h2>Class Schedule</h2>
          <p>View your assigned class schedule.</p>
        </div>

        <div className="dashboard-card">
          <span className="card-label">UPDATES</span>
          <h2>Announcements</h2>
          <p>Check the latest announcements and updates.</p>
        </div>
      </div>
    </section>
  )
}

export default Dashboard