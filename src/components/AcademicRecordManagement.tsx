
import { useEffect, useState } from 'react'
import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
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

interface AcademicSubject {
  code: string
  units: number
  grade: string
  status: string
}

const defaultSubjects: AcademicSubject[] = [
  { code: 'CC 106', units: 3, grade: '', status: '' },
  { code: 'IT ST1', units: 3, grade: '', status: '' },
  { code: 'IT ST2', units: 3, grade: '', status: '' },
  { code: 'IT 311', units: 3, grade: '', status: '' },
  { code: 'IT 312', units: 3, grade: '', status: '' },
  { code: 'IT 313', units: 3, grade: '', status: '' },
  { code: 'GEC 6', units: 3, grade: '', status: '' },
]

const statusOptions = [
  'Passed',
  'Failed',
  'Incomplete',
  'Dropped',
]

function AcademicRecordManagement() {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStudent, setSelectedStudent] =
    useState<Student | null>(null)
  const [subjects, setSubjects] =
    useState<AcademicSubject[]>(defaultSubjects)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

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

  const handleViewRecords = async (student: Student) => {
    setSelectedStudent(student)
    setSubjects(defaultSubjects.map((subject) => ({ ...subject })))
    setError('')
    setSuccess('')

    try {
      const recordRef = doc(db, 'academicRecords', student.id)
      const recordSnapshot = await getDoc(recordRef)

      if (recordSnapshot.exists()) {
        const savedSubjects = recordSnapshot.data()
          .subjects as AcademicSubject[] | undefined

        if (Array.isArray(savedSubjects)) {
          const updatedSubjects = defaultSubjects.map((subject) => {
            const savedSubject = savedSubjects.find(
              (item) => item.code === subject.code
            )

            return {
              ...subject,
              grade: savedSubject?.grade || '',
              status: savedSubject?.status || '',
            }
          })

          setSubjects(updatedSubjects)
        }
      }
    } catch (error) {
      console.error('Error loading student grades:', error)
      setError('Unable to load this student’s academic records.')
    }
  }

  const handleSubjectChange = (
    code: string,
    field: 'grade' | 'status',
    value: string
  ) => {
    setSubjects((currentSubjects) =>
      currentSubjects.map((subject) =>
        subject.code === code
          ? { ...subject, [field]: value }
          : subject
      )
    )
  }

  const handleSaveRecords = async () => {
    if (!selectedStudent) return

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const recordRef = doc(
        db,
        'academicRecords',
        selectedStudent.id
      )

      await setDoc(
        recordRef,
        {
          studentId: selectedStudent.id,
          studentNumber: selectedStudent.studentId || '',
          studentName: selectedStudent.fullName || '',
          subjects,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      )

      setSuccess('Academic records saved successfully.')
    } catch (error) {
      console.error('Error saving academic records:', error)
      setError('Unable to save academic records. Please try again.')
    } finally {
      setSaving(false)
    }
  }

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
      <div className="page-header">
        <p className="page-label">ADMINISTRATION</p>
        <h1>Academic Records</h1>
        <p>
          Manage the grades and academic status of registered IT students.
        </p>
      </div>

      <div className="admin-summary">
        <div className="admin-summary-card">
          <span>TOTAL STUDENT RECORDS</span>
          <h2>{students.length}</h2>
        </div>
      </div>

      {error && <p className="admin-error">{error}</p>}
      {success && <p className="admin-success">{success}</p>}

      {selectedStudent && (
        <div className="admin-edit-card">
          <div className="admin-edit-header">
            <h2>Manage Academic Records</h2>
            <p>
              Enter or update the grades and status for each subject.
            </p>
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

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Subject Code</th>
                  <th>Units</th>
                  <th>Grade</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {subjects.map((subject) => (
                  <tr key={subject.code}>
                    <td>{subject.code}</td>
                    <td>{subject.units}</td>
                    <td>
                      <input
                        type="text"
                        value={subject.grade}
                        placeholder="Enter grade"
                        onChange={(event) =>
                          handleSubjectChange(
                            subject.code,
                            'grade',
                            event.target.value
                          )
                        }
                      />
                    </td>
                    <td>
                      <select
                        value={subject.status}
                        onChange={(event) =>
                          handleSubjectChange(
                            subject.code,
                            'status',
                            event.target.value
                          )
                        }
                      >
                        <option value="">Select status</option>
                        {statusOptions.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="admin-edit-actions">
            <button
              type="button"
              className="admin-cancel-button"
              onClick={() => {
                setSelectedStudent(null)
                setError('')
                setSuccess('')
              }}
              disabled={saving}
            >
              Close
            </button>

            <button
              type="button"
              className="admin-edit-button"
              onClick={handleSaveRecords}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Academic Records'}
            </button>
          </div>
        </div>
      )}

      <div className="admin-records">
        <div className="admin-records-header">
          <h2>Student Academic Records</h2>

          <input
            type="text"
            placeholder="Search by name, student ID, or major..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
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
                          onClick={() => handleViewRecords(student)}
                        >
                          Manage Records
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
