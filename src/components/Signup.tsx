import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'

function Signup() {
  const navigate = useNavigate()

  const [studentId, setStudentId] = useState('')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [course, setCourse] = useState('BS Information Technology')
  const [major, setMajor] = useState('')
  const [yearLevel, setYearLevel] = useState('')
  const [block, setBlock] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSignup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    try {
      setLoading(true)

      // Create the Firebase Authentication account
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      )

      const user = userCredential.user

      // Save the student's information in Firestore
      await setDoc(doc(db, 'students', user.uid), {
        studentId,
        fullName,
        email,
        course,
        major,
        yearLevel,
        block,
        uid: user.uid,
      })

      alert('Account created successfully!')

      navigate('/login')
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        setError('This email address is already registered.')
      } else if (error.code === 'auth/invalid-email') {
        setError('Please enter a valid email address.')
      } else if (error.code === 'auth/weak-password') {
        setError('Password must be at least 6 characters long.')
      } else {
        setError('Registration failed. Please try again.')
        console.error(error)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="signup-page">
      <div className="signup-card">

        <div className="signup-heading">
          <div className="logo-icon">S</div>
          <h1>Create Account</h1>
          <p>Register for the SORSU Student Portal.</p>
        </div>

        <form className="signup-form" onSubmit={handleSignup}>

          <div className="form-group">
            <label htmlFor="studentId">Student ID</label>
            <input
              id="studentId"
              type="text"
              placeholder="Enter your student ID"
              value={studentId}
              onChange={(event) => setStudentId(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              type="text"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="signupEmail">Email Address</label>
            <input
              id="signupEmail"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="course">Course</label>
            <input
              id="course"
              type="text"
              value={course}
              onChange={(event) => setCourse(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="major">Major</label>
            <select
              id="major"
              value={major}
              onChange={(event) => setMajor(event.target.value)}
              required
            >
              <option value="">Select Major</option>
              <option value="Networking">Networking</option>
              <option value="Web & Mobile Development">
                Web & Mobile Development
              </option>
            </select>
          </div>

          <div className="signup-row">
            <div className="form-group">
              <label htmlFor="yearLevel">Year Level</label>
              <select
                id="yearLevel"
                value={yearLevel}
                onChange={(event) => setYearLevel(event.target.value)}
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
                value={block}
                onChange={(event) => setBlock(event.target.value)}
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

          <div className="form-group">
            <label htmlFor="signupPassword">Password</label>
            <input
              id="signupPassword"
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={6}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              minLength={6}
              required
            />
          </div>

          {error && <p className="signup-error">{error}</p>}

          <button
            type="submit"
            className="signup-button"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>

          <p className="signup-footer">
            Already have an account? <Link to="/login">Log In</Link>
          </p>

        </form>
      </div>
    </section>
  )
}

export default Signup