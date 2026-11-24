
import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'

interface Student {
  fullName?: string
  course?: string
}

interface PortalTopbarProps {
  title: string
}

function PortalTopbar({ title }: PortalTopbarProps) {
  const [student, setStudent] = useState<Student | null>(null)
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
          const data = studentSnapshot.data()

          setStudent({
            fullName: data.fullName || '',
            course: data.course || '',
          })
        } else {
          setStudent(null)
        }
      } catch (error) {
        console.error('Error loading topbar information:', error)
        setStudent(null)
      } finally {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [])

  const fullName = student?.fullName?.trim() || 'Student'
  const course = student?.course || 'Not Available'

  const initials = fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((name) => name.charAt(0).toUpperCase())
    .join('') || 'ST'

  return (
    <header className="topbar">
      <div>
        <p className="system-label">SORSU • BULAN CAMPUS</p>
        <h2>{title}</h2>
      </div>

      <div className="topbar-right">
        <div className="student-mini-profile">
          <div className="student-info">
            <h4>{loading ? 'Loading...' : fullName}</h4>
            <p>{loading ? 'Please wait...' : course}</p>
          </div>

          <div className="student-avatar">
            {loading ? 'ST' : initials}
          </div>
        </div>
      </div>
    </header>
  )
}

export default PortalTopbar
