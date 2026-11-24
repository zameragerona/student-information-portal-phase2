
import { useEffect, useState } from 'react'
import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { onAuthStateChanged } from 'firebase/auth'
import { auth, db } from '../firebase'

interface Student {
  studentId: string
  fullName: string
  email: string
  course: string
  major: string
  yearLevel: string
  block: string
}

function Profile() {
  const [student, setStudent] = useState<Student | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [formData, setFormData] = useState({
    fullName: '',
    course: '',
    major: '',
    yearLevel: '',
    block: '',
  })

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
          const data = studentSnapshot.data() as Student
          setStudent(data)

          setFormData({
            fullName: data.fullName || '',
            course: data.course || '',
            major: data.major || '',
            yearLevel: data.yearLevel || '',
            block: data.block || '',
          })
        } else {
          setStudent(null)
        }
      } catch (error) {
        console.error('Error loading student profile:', error)
        setError('Unable to load your profile.')
      } finally {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [])

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  function handleEdit() {
    if (!student) return

    setFormData({
      fullName: student.fullName,
      course: student.course,
      major: student.major,
      yearLevel: student.yearLevel,
      block: student.block,
    })

    setError('')
    setSuccess('')
    setEditing(true)
  }

  function handleCancel() {
    if (!student) return

    setFormData({
      fullName: student.fullName,
      course: student.course,
      major: student.major,
      yearLevel: student.yearLevel,
      block: student.block,
    })

    setError('')
    setEditing(false)
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const user = auth.currentUser

    if (!user) {
      setError('Please log in again.')
      return
    }

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const studentRef = doc(db, 'students', user.uid)

      await updateDoc(studentRef, {
        fullName: formData.fullName.trim(),
        course: formData.course.trim(),
        major: formData.major,
        yearLevel: formData.yearLevel,
        block: formData.block,
      })

      setStudent((previous) =>
        previous
          ? {
              ...previous,
              ...formData,
              fullName: formData.fullName.trim(),
              course: formData.course.trim(),
            }
          : previous
      )

      setEditing(false)
      setSuccess('Your profile has been updated successfully.')
    } catch (error) {
      console.error('Error updating profile:', error)
      setError('Unable to update your profile. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <section className="profile-page">
        <p>Loading profile...</p>
      </section>
    )
  }

  if (!student) {
    return (
      <section className="profile-page">
        <h1>Profile</h1>
        <p>Student information could not be found.</p>
      </section>
    )
  }

  return (
    <section className="profile-page">
      <div className="page-header">
        <p className="page-label">STUDENT INFORMATION</p>
        <h1>My Profile</h1>
        <p>View and manage your student information.</p>
      </div>

      <div className="profile-card">
        <div className="profile-avatar">
          {student.fullName.charAt(0).toUpperCase()}
        </div>

        {error && <p className="profile-error">{error}</p>}
        {success && <p className="profile-success">{success}</p>}

        {editing ? (
          <form className="profile-info" onSubmit={handleSave}>
            <div className="profile-field">
              <span>Student ID</span>
              <strong>{student.studentId}</strong>
            </div>

            <div className="profile-field">
              <span>Email Address</span>
              <strong>{student.email}</strong>
            </div>

            <div className="form-group">
              <label htmlFor="fullName">Student Name</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="course">Course</label>
              <input
                id="course"
                name="course"
                type="text"
                value={formData.course}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="major">Major</label>
              <select
                id="major"
                name="major"
                value={formData.major}
                onChange={handleChange}
                required
              >
                <option value="">Select Major</option>
                <option value="Networking">Networking</option>
                <option value="Web & Mobile Development">
                  Web & Mobile Development
                </option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="yearLevel">Year Level</label>
              <select
                id="yearLevel"
                name="yearLevel"
                value={formData.yearLevel}
                onChange={handleChange}
                required
              >
                <option value="">Select Year</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="block">Block</label>
              <select
                id="block"
                name="block"
                value={formData.block}
                onChange={handleChange}
                required
              >
                <option value="">Select Block</option>
                <option value="1">Block 1</option>
                <option value="2">Block 2</option>
                <option value="3">Block 3</option>
                <option value="4">Block 4</option>
                <option value="5">Block 5</option>
              </select>
            </div>

            <div className="profile-actions">
              <button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="profile-info">
              <div className="profile-field">
                <span>Student Name</span>
                <strong>{student.fullName}</strong>
              </div>

              <div className="profile-field">
                <span>Student ID</span>
                <strong>{student.studentId}</strong>
              </div>

              <div className="profile-field">
                <span>Email Address</span>
                <strong>{student.email}</strong>
              </div>

              <div className="profile-field">
                <span>Course</span>
                <strong>{student.course}</strong>
              </div>

              <div className="profile-field">
                <span>Major</span>
                <strong>{student.major}</strong>
              </div>

              <div className="profile-field">
                <span>Year Level</span>
                <strong>{student.yearLevel}</strong>
              </div>

              <div className="profile-field">
                <span>Block</span>
                <strong>{student.block}</strong>
              </div>
            </div>

            <div className="profile-actions">
              <button type="button" onClick={handleEdit}>
                Edit Profile
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}

export default Profile
