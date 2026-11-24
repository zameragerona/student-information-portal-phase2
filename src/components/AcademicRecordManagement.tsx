
import { useEffect, useState } from 'react'
import {
  collection,
  doc,
  getDoc,
  getDocs,
} from 'firebase/firestore'
import { onAuthStateChanged } from 'firebase/auth'
import { auth, db } from '../firebase'

interface Student {
  id: string
  studentId: string
  fullName: string
  email: string
  course: string
  major: string
  yearLevel: string
  block: string
}

function AcademicRecordManagement() {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStudent, setSelectedStudent] =
    useState<Student | null>(null)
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

        const studentList = studentsSnapshot.docs.map(
          (studentDoc) => ({
            id: studentDoc.id,
            ...studentDoc.data(),
          })
        ) as Student[]

        setStudents(studentList)
      } catch (error) {
        console.error('Error loading academic records:', error)
        setError('Unable to load academic records.')
      } finally {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [])

  const filteredStudents = students.filter((student) => {
    const search = searchTerm.toLowerCase()

    return (
      student.fullName?.toLowerCase().includes(search) ||
      student.studentId?.toLowerCase().includes(search) ||
      student.email?.toLowerCase().includes(search) ||
      student.major?.toLowerCase().includes(search)
    )
  })

  if (loading) {
    return (
      <section className="admin-page">
        <p>Loading academic records...</p>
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
        <h1>Academic Records</h1>
        <p>
          View and monitor the academic information of registered students.
        </p>
      </div>

      {/* SUMMARY */}
      <div className="admin-summary">
        <div className="admin-summary-card">
          <span>TOTAL STUDENT RECORDS</span>
          <h2>{students.length}</h2>
        </div>
      </div>

      {error && (
        <p className="admin-error">{error}</p>
      )}

      {/* SELECTED STUDENT */}
      {selectedStudent && (
        <div className="admin-edit-card">
          <div className="admin-edit-header">
            <h2>Student Academic Information</h2>
            <p>Registered academic information of the selected student.</p>
          </div>

          <div className="admin-readonly-info">
            <div>
              <span>Student ID</span>
              <strong>{selectedStudent.studentId || 'N/A'}</strong>
            </div>

            <div>
              <span>Full Name</span>
              <strong>{selectedStudent.fullName || 'N/A'}</strong>
            </div>

            <div>
              <span>Email Address</span>
              <strong>{selectedStudent.email || 'N/A'}</strong>
            </div>

            <div>
              <span>Course</span>
              <strong>{selectedStudent.course || 'N/A'}</strong>
            </div>

            <div>
              <span>Major</span>
              <strong>{selectedStudent.major || 'N/A'}</strong>
            </div>

            <div>
              <span>Year Level</span>
              <strong>{selectedStudent.yearLevel || 'N/A'}</strong>
            </div>

            <div>
              <span>Block</span>
              <strong>{selectedStudent.block || 'N/A'}</strong>
            </div>
          </div>

          <div className="admin-edit-actions">
            <button
              type="button"
              className="admin-cancel-button"
              onClick={() => setSelectedStudent(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* STUDENT RECORDS */}
      <div className="admin-records">

        <div className="admin-records-header">
          <h2>Student Academic Records</h2>

          <input
            type="text"
            placeholder="Search by name, student ID, or major..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
          />
        </div>

        {filteredStudents.length === 0 ? (
          <p className="admin-empty">
            No academic records found.
          </p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Full Name</th>
                  <th>Major</th>
                  <th>Year Level</th>
                  <th>Block</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>{student.studentId || 'N/A'}</td>
                    <td>{student.fullName || 'N/A'}</td>
                    <td>{student.major || 'N/A'}</td>
                    <td>{student.yearLevel || 'N/A'}</td>
                    <td>{student.block || 'N/A'}</td>

                    <td>
                      <div className="admin-table-actions">
                        <button
                          type="button"
                          className="admin-edit-button"
                          onClick={() =>
                            setSelectedStudent(student)
                          }
                        >
                          View Records
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </section>
  )
}

export default AcademicRecordManagement
