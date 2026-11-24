import { useEffect, useState } from 'react'
import {
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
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

interface StudentForm {
  fullName: string
  course: string
  major: string
  yearLevel: string
  block: string
}

function StudentManagement() {
  const [students, setStudents] = useState<Student[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [editingStudent, setEditingStudent] = useState<Student | null>(null)

  const [formData, setFormData] = useState<StudentForm>({
    fullName: '',
    course: '',
    major: '',
    yearLevel: '',
    block: '',
  })

  const [saving, setSaving] = useState(false)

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

        const studentList = studentsSnapshot.docs.map((studentDoc) => ({
          id: studentDoc.id,
          ...studentDoc.data(),
        })) as Student[]

        setStudents(studentList)
      } catch (error) {
        console.error('Error loading student records:', error)
        setError('Unable to load student records.')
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
      student.email?.toLowerCase().includes(search)
    )
  })

  function handleEdit(student: Student) {
    setEditingStudent(student)

    setFormData({
      fullName: student.fullName || '',
      course: student.course || '',
      major: student.major || '',
      yearLevel: student.yearLevel || '',
      block: student.block || '',
    })

    setError('')
    setSuccess('')
  }

  function handleCancelEdit() {
    setEditingStudent(null)
    setError('')
  }

  function handleInputChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = event.target

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }))
  }

  async function handleSaveChanges(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    if (!editingStudent) return

    if (
      !formData.fullName.trim() ||
      !formData.course.trim() ||
      !formData.major ||
      !formData.yearLevel ||
      !formData.block
    ) {
      setError('Please complete all student information.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const studentRef = doc(db, 'students', editingStudent.id)

      await updateDoc(studentRef, {
        fullName: formData.fullName.trim(),
        course: formData.course.trim(),
        major: formData.major,
        yearLevel: formData.yearLevel,
        block: formData.block,
      })

      setStudents((previousStudents) =>
        previousStudents.map((student) =>
          student.id === editingStudent.id
            ? { ...student, ...formData }
            : student
        )
      )

      setEditingStudent(null)
      setSuccess('Student record updated successfully!')
    } catch (error) {
      console.error('Error updating student record:', error)
      setError('Unable to update student record. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteStudent(student: Student) {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete the Firestore record for ${student.fullName} (${student.studentId})? This will not delete their Firebase Authentication account.`
    )

    if (!confirmDelete) return

    setError('')
    setSuccess('')

    try {
      await deleteDoc(doc(db, 'students', student.id))

      setStudents((previousStudents) =>
        previousStudents.filter(
          (existingStudent) => existingStudent.id !== student.id
        )
      )

      if (editingStudent?.id === student.id) {
        setEditingStudent(null)
      }

      setSuccess('Student Firestore record deleted successfully!')
    } catch (error) {
      console.error('Error deleting student record:', error)
      setError('Unable to delete student record. Please try again.')
    }
  }

  if (loading) {
    return <p>Loading student management...</p>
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
        <h1>Student Management</h1>
        <p>Manage registered student information.</p>
      </div>

      <div className="admin-summary">
        <div className="admin-summary-card">
          <span>TOTAL REGISTERED STUDENTS</span>
          <h2>{students.length}</h2>
        </div>
      </div>

      {success && <p className="admin-success">{success}</p>}

      {error && !editingStudent && (
        <p className="admin-error">{error}</p>
      )}

      {editingStudent && (
        <div className="admin-edit-card">
          <div className="admin-edit-header">
            <h2>Edit Student Record</h2>
            <p>Update the student's information below.</p>
          </div>

          <div className="admin-readonly-info">
            <div>
              <span>Student ID</span>
              <strong>{editingStudent.studentId}</strong>
            </div>

            <div>
              <span>Email Address</span>
              <strong>{editingStudent.email}</strong>
            </div>
          </div>

          <form onSubmit={handleSaveChanges}>
            <div className="admin-form-grid">
              <div className="admin-form-group">
                <label htmlFor="admin-fullName">Full Name</label>
                <input
                  id="admin-fullName"
                  name="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="admin-form-group">
                <label htmlFor="admin-course">Course</label>
                <input
                  id="admin-course"
                  name="course"
                  type="text"
                  value={formData.course}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="admin-form-group">
                <label htmlFor="admin-major">Major</label>
                <select
                  id="admin-major"
                  name="major"
                  value={formData.major}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Major</option>
                  <option value="Networking">Networking</option>
                  <option value="Web & Mobile Development">
                    Web & Mobile Development
                  </option>
                </select>
              </div>

              <div className="admin-form-group">
                <label htmlFor="admin-yearLevel">Year Level</label>
                <select
                  id="admin-yearLevel"
                  name="yearLevel"
                  value={formData.yearLevel}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Year Level</option>
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                </select>
              </div>

              <div className="admin-form-group">
                <label htmlFor="admin-block">Block</label>
                <select
                  id="admin-block"
                  name="block"
                  value={formData.block}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Block</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                  <option value="5">5</option>
                </select>
              </div>
            </div>

            {error && <p className="admin-error">{error}</p>}

            <div className="admin-edit-actions">
              <button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                type="button"
                className="admin-cancel-button"
                onClick={handleCancelEdit}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="admin-records">
        <div className="admin-records-header">
          <h2>Student List</h2>

          <input
            type="text"
            placeholder="Search by name, student ID, or email..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        {filteredStudents.length === 0 ? (
          <p className="admin-empty">No student records found.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Major</th>
                  <th>Year Level</th>
                  <th>Block</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>{student.studentId}</td>
                    <td>{student.fullName}</td>
                    <td>{student.email}</td>
                    <td>{student.major}</td>
                    <td>{student.yearLevel}</td>
                    <td>{student.block}</td>

                    <td>
                      <div className="admin-table-actions">
                        <button
                          type="button"
                          className="admin-edit-button"
                          onClick={() => handleEdit(student)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="admin-delete-button"
                          onClick={() => handleDeleteStudent(student)}
                        >
                          Delete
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

export default StudentManagement