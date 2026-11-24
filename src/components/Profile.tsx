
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
      <section className="dashboard">
        <div className="panel profile-section">
          <p>Loading profile...</p>
        </div>
      </section>
    )
  }

  if (!student) {
    return (
      <section className="dashboard">
        <div className="panel profile-section">
          <h2>Profile</h2>
          <p>Student information could not be found.</p>
        </div>
      </section>
    )
  }

  const profileInitials = student.fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((name) => name.charAt(0).toUpperCase())
    .join('') || 'ST'

  return (
    <>
      {/* TOPBAR */}
      <header className="topbar">
        <div>
          <p className="system-label">SORSU • BULAN CAMPUS</p>
          <h2>My Profile</h2>
        </div>

        <div className="topbar-right">
          <div className="student-mini-profile">
            <div className="student-info">
              <h4>{student.fullName}</h4>
              <p>{student.course}</p>
            </div>

            <div className="student-avatar">
              {profileInitials}
            </div>
          </div>
        </div>
      </header>

      {/* PROFILE CONTENT */}
      <section className="dashboard">
        <div className="panel profile-section">

          {/* PROFILE TITLE */}
          <div className="panel-header">
            <div>
              <p className="panel-label">STUDENT INFORMATION</p>
              <h2>Personal Profile</h2>
            </div>

            {!editing && (
              <button
                type="button"
                className="profile-edit-btn"
                onClick={handleEdit}
              >
                ✎ Edit Profile
              </button>
            )}
          </div>

          {/* PROFILE HEADER */}
          <div className="profile-card">
            <div className="profile-avatar">
              {profileInitials}
            </div>

            <h2>{student.fullName}</h2>

            <p>{student.course}</p>

            <span className="profile-status">
              Active Student
            </span>
          </div>

          {/* ERROR AND SUCCESS MESSAGES */}
          {error && (
            <p className="profile-error">{error}</p>
          )}

          {success && (
            <p className="profile-success">{success}</p>
          )}

          {/* VIEW PROFILE */}
          {!editing && (
            <div className="profile-grid">

              <div className="profile-field">
                <label>Student ID</label>
                <p>{student.studentId || 'Not available'}</p>
              </div>

              <div className="profile-field">
                <label>Full Name</label>
                <p>{student.fullName || 'Not available'}</p>
              </div>

              <div className="profile-field">
                <label>Email Address</label>
                <p>{student.email || 'Not available'}</p>
              </div>

              <div className="profile-field">
                <label>Program</label>
                <p>{student.course || 'Not available'}</p>
              </div>

              <div className="profile-field">
                <label>Major</label>
                <p>{student.major || 'Not available'}</p>
              </div>

              <div className="profile-field">
                <label>Year Level</label>
                <p>{student.yearLevel || 'Not available'}</p>
              </div>

              <div className="profile-field">
                <label>Block</label>
                <p>
                  {student.block ? `Block ${student.block}` : 'Not assigned'}
                </p>
              </div>

              <div className="profile-field">
                <label>Campus</label>
                <p>SORSU - Bulan Campus</p>
              </div>

            </div>
          )}

          {/* EDIT PROFILE FORM */}
          {editing && (
            <form
              className="profile-edit-form"
              onSubmit={handleSave}
            >
              <div className="profile-form-grid">

                {/* FULL NAME */}
                <div className="profile-form-field">
                  <label htmlFor="editFullName">Full Name</label>
                  <input
                    id="editFullName"
                    name="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* EMAIL - READ ONLY */}
                <div className="profile-form-field">
                  <label htmlFor="editEmail">Email Address</label>
                  <input
                    id="editEmail"
                    type="email"
                    value={student.email}
                    readOnly
                  />
                </div>

                {/* COURSE - EXISTING PHASE 2 FUNCTIONALITY */}
                <div className="profile-form-field">
                  <label htmlFor="editCourse">Course</label>
                  <input
                    id="editCourse"
                    name="course"
                    type="text"
                    value={formData.course}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* MAJOR */}
                <div className="profile-form-field">
                  <label htmlFor="editMajor">Major</label>
                  <select
                    id="editMajor"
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

                {/* YEAR LEVEL */}
                <div className="profile-form-field">
                  <label htmlFor="editYearLevel">Year Level</label>
                  <select
                    id="editYearLevel"
                    name="yearLevel"
                    value={formData.yearLevel}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Year Level</option>
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>

                {/* BLOCK */}
                <div className="profile-form-field">
                  <label htmlFor="editBlock">Block</label>
                  <select
                    id="editBlock"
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

              </div>

              {/* FORM BUTTONS */}
              <div className="profile-form-actions">
                <button
                  type="button"
                  className="profile-cancel-btn"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="profile-save-btn"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : '✓ Save Changes'}
                </button>
              </div>

            </form>
          )}

        </div>
      </section>
    </>
  )
}

export default Profile
