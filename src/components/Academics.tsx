
import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'
import PortalTopbar from './PortalTopbar'

interface Student {
  major?: string
  yearLevel?: string
  block?: string
}

const subjects = [
  { code: 'CC 106', units: 3 },
  { code: 'IT ST1', units: 3 },
  { code: 'IT ST2', units: 3 },
  { code: 'IT 311', units: 3 },
  { code: 'IT 312', units: 3 },
  { code: 'IT 313', units: 3 },
  { code: 'GEC 6', units: 3 },
]

function getYearNumber(yearLevel?: string) {
  const year = yearLevel?.toLowerCase().trim() || ''

  if (year.includes('first') || year.includes('1st') || year === '1') return '1'
  if (year.includes('second') || year.includes('2nd') || year === '2') return '2'
  if (year.includes('third') || year.includes('3rd') || year === '3') return '3'
  if (year.includes('fourth') || year.includes('4th') || year === '4') return '4'

  return ''
}

function Academics() {
  const [student, setStudent] = useState<Student | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setStudent(null)
        setError('Please log in to view your academic records.')
        setLoading(false)
        return
      }

      try {
        const studentRef = doc(db, 'students', user.uid)
        const studentSnapshot = await getDoc(studentRef)

        if (studentSnapshot.exists()) {
          const data = studentSnapshot.data()

          setStudent({
            major: data.major || '',
            yearLevel: data.yearLevel || '',
            block: data.block || '',
          })

          setError('')
        } else {
          setStudent(null)
          setError('Student information could not be found.')
        }
      } catch (error) {
        console.error('Error fetching academic information:', error)
        setError('Unable to load your academic records.')
      } finally {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [])

  if (loading) {
    return (
      <section className="academics-page">
        <PortalTopbar title="Academic Records" />

        <div className="academic-record-card">
          <p>Loading academic records...</p>
        </div>
      </section>
    )
  }

  if (error || !student) {
    return (
      <section className="academics-page">
        <PortalTopbar title="Academic Records" />

        <div className="academic-record-card">
          <p>{error || 'Student information could not be found.'}</p>
        </div>
      </section>
    )
  }

  const normalizedMajor = student.major?.trim().toLowerCase() || ''

  const isNetworking = normalizedMajor.includes('network')
  const isWebDevelopment =
    normalizedMajor.includes('web') ||
    normalizedMajor.includes('development')

  const majorName = isNetworking
    ? 'Networking'
    : isWebDevelopment
      ? 'Web Development'
      : student.major || 'Major not specified'

  const hasRecognizedMajor = isNetworking || isWebDevelopment

  const yearNumber = getYearNumber(student.yearLevel)

  const blockLabel =
    yearNumber && student.block
      ? `Block ${yearNumber}-${student.block}`
      : 'Block information unavailable'

  return (
    <section className="academics-page">
      <PortalTopbar title="Academic Records" />

      <p className="page-subtitle">
        View your subjects, units, grades, and academic status.
      </p>

      <div className="academic-record-card">
        <div className="academic-record-header">
          <div className="academic-major-info">
            <p className="card-label">REGISTERED MAJOR</p>
            <h2>{majorName}</h2>

            <div className="academic-block-label">
              <span className="academic-block-dot"></span>
              {blockLabel}
            </div>
          </div>

          <div className="academic-total-units">
            <strong>21</strong>
            <span>Total Units</span>
          </div>
        </div>

        {hasRecognizedMajor ? (
          <div className="academic-table-wrapper">
            <table className="academic-table">
              <thead>
                <tr>
                  <th>Subject Code</th>
                  <th>Unit</th>
                  <th>Grade</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {subjects.map((subject) => (
                  <tr key={subject.code}>
                    <td className="subject-code">{subject.code}</td>
                    <td>{subject.units}</td>
                    <td>
                      <span className="academic-na">N/A</span>
                    </td>
                    <td>
                      <span className="academic-na">N/A</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="academic-empty-state">
            Your registered major does not match the available academic
            records. Please check your student profile.
          </div>
        )}
      </div>
    </section>
  )
}

export default Academics
