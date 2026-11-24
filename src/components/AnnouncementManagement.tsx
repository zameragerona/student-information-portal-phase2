import { useEffect, useMemo, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  updateDoc,
} from 'firebase/firestore'
import { auth, db } from '../firebase'

interface Announcement {
  id: string
  title: string
  description: string
  category: string
  label: string
  date: string
}

function AnnouncementManagement() {
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)
  const [announcements, setAnnouncements] = useState<Announcement[]>([])

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('academic')
  const [label, setLabel] = useState('ACADEMIC')
  const [date, setDate] = useState('')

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

        const adminStatus =
          adminSnapshot.exists() &&
          adminSnapshot.data().role === 'admin'

        setIsAdmin(adminStatus)

        if (adminStatus) {
          await loadAnnouncements()
        }
      } catch (error) {
        console.error('Error checking admin account:', error)
        setIsAdmin(false)
      } finally {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [])

  async function loadAnnouncements() {
    try {
      const announcementsRef = collection(db, 'announcements')
      const snapshot = await getDocs(announcementsRef)

      const data: Announcement[] = snapshot.docs.map((announcementDoc) => {
        const announcementData = announcementDoc.data()

        return {
          id: announcementDoc.id,
          title: announcementData.title || '',
          description: announcementData.description || '',
          category: announcementData.category || 'academic',
          label: announcementData.label || 'ACADEMIC',
          date: announcementData.date || '',
        }
      })

      setAnnouncements(data)
    } catch (error) {
      console.error('Error loading announcements:', error)
      alert('Unable to load announcements.')
    }
  }

  function resetForm() {
    setTitle('')
    setDescription('')
    setCategory('academic')
    setLabel('ACADEMIC')
    setDate('')
    setEditingId(null)
    setShowForm(false)
  }

  function handleCategoryChange(value: string) {
    setCategory(value)

    if (value === 'academic') {
      setLabel('ACADEMIC')
    } else if (value === 'events') {
      setLabel('EVENT')
    } else if (value === 'important') {
      setLabel('NOTICE')
    }
  }

  function handleEdit(announcement: Announcement) {
    setEditingId(announcement.id)
    setTitle(announcement.title)
    setDescription(announcement.description)
    setCategory(announcement.category)
    setLabel(announcement.label)
    setDate(announcement.date)
    setShowForm(true)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()

    if (!title.trim() || !description.trim() || !date.trim()) {
      alert('Please complete all required fields.')
      return
    }

    setSaving(true)

    try {
      const announcementData = {
        title: title.trim(),
        description: description.trim(),
        category,
        label,
        date: date.trim(),
      }

      if (editingId) {
        const announcementRef = doc(
          db,
          'announcements',
          editingId
        )

        await updateDoc(
          announcementRef,
          announcementData
        )
      } else {
        await addDoc(
          collection(db, 'announcements'),
          announcementData
        )
      }

      await loadAnnouncements()
      resetForm()
    } catch (error) {
      console.error('Error saving announcement:', error)
      alert('Unable to save announcement. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this announcement?'
    )

    if (!confirmDelete) return

    try {
      await deleteDoc(doc(db, 'announcements', id))
      await loadAnnouncements()
    } catch (error) {
      console.error('Error deleting announcement:', error)
      alert('Unable to delete announcement.')
    }
  }

  const filteredAnnouncements = useMemo(() => {
    const search = searchTerm.trim().toLowerCase()

    return announcements.filter((announcement) => {
      const matchesSearch =
        !search ||
        announcement.title.toLowerCase().includes(search) ||
        announcement.description.toLowerCase().includes(search) ||
        announcement.label.toLowerCase().includes(search)

      const matchesCategory =
        selectedCategory === 'all' ||
        announcement.category === selectedCategory

      return matchesSearch && matchesCategory
    })
  }, [announcements, searchTerm, selectedCategory])

  if (loading) {
    return (
      <section className="announcement-management-page">
        <div className="page-header">
          <p className="page-label">
            ANNOUNCEMENT MANAGEMENT
          </p>
          <h1>Announcement Management</h1>
          <p>Loading announcement management...</p>
        </div>
      </section>
    )
  }

  if (!isAdmin) {
    return (
      <section className="announcement-management-page">
        <div className="page-header">
          <p className="page-label">
            ANNOUNCEMENT MANAGEMENT
          </p>
          <h1>Access Denied</h1>
          <p>
            You do not have administrator permissions.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="announcement-management-page">

      <div className="page-header">
        <p className="page-label">
          ANNOUNCEMENT MANAGEMENT
        </p>
        <h1>Announcement Management</h1>
        <p>
          Create, update, and manage student announcements.
        </p>
      </div>

      {/* FORM */}
      {showForm && (
        <section className="announcement-management-form-card">
          <div className="announcement-management-form-header">
            <div>
              <p className="admin-panel-label">
                {editingId
                  ? 'EDIT ANNOUNCEMENT'
                  : 'NEW ANNOUNCEMENT'}
              </p>

              <h2>
                {editingId
                  ? 'Edit Announcement'
                  : 'Create Announcement'}
              </h2>
            </div>

            <button
              type="button"
              className="announcement-management-cancel"
              onClick={resetForm}
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="announcement-management-form-grid">

              <div className="announcement-management-field full">
                <label htmlFor="announcement-title">
                  Title
                </label>

                <input
                  id="announcement-title"
                  type="text"
                  placeholder="Enter announcement title..."
                  value={title}
                  onChange={(e) =>
                    setTitle(e.target.value)
                  }
                />
              </div>

              <div className="announcement-management-field">
                <label htmlFor="announcement-category">
                  Category
                </label>

                <select
                  id="announcement-category"
                  value={category}
                  onChange={(e) =>
                    handleCategoryChange(e.target.value)
                  }
                >
                  <option value="academic">
                    Academic
                  </option>
                  <option value="events">
                    Events
                  </option>
                  <option value="important">
                    Important
                  </option>
                </select>
              </div>

              <div className="announcement-management-field">
                <label htmlFor="announcement-label">
                  Label
                </label>

                <input
                  id="announcement-label"
                  type="text"
                  value={label}
                  onChange={(e) =>
                    setLabel(e.target.value.toUpperCase())
                  }
                />
              </div>

              <div className="announcement-management-field">
                <label htmlFor="announcement-date">
                  Date
                </label>

                <input
                  id="announcement-date"
                  type="text"
                  placeholder="e.g. November 2026"
                  value={date}
                  onChange={(e) =>
                    setDate(e.target.value)
                  }
                />
              </div>

              <div className="announcement-management-field full">
                <label htmlFor="announcement-description">
                  Description
                </label>

                <textarea
                  id="announcement-description"
                  rows={5}
                  placeholder="Enter announcement details..."
                  value={description}
                  onChange={(e) =>
                    setDescription(e.target.value)
                  }
                />
              </div>

            </div>

            <div className="announcement-management-form-actions">
              <button
                type="button"
                className="announcement-management-secondary-button"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="announcement-management-primary-button"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Announcement'
                    : 'Publish Announcement'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* TOOLBAR */}
      <div className="announcement-management-toolbar">

        <div className="announcement-management-search">
          <span className="announcement-management-search-icon">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          </span>

          <input
            type="text"
            placeholder="Search announcements..."
            value={searchTerm}
            onChange={(e) =>
              setSearchTerm(e.target.value)
            }
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) =>
            setSelectedCategory(e.target.value)
          }
        >
          <option value="all">
            All Announcements
          </option>
          <option value="academic">
            Academic
          </option>
          <option value="events">
            Events
          </option>
          <option value="important">
            Important
          </option>
        </select>

        <button
          type="button"
          className="announcement-management-add-button"
          onClick={() => {
            resetForm()
            setShowForm(true)
          }}
        >
          <span>+</span>
          Add Announcement
        </button>
      </div>

      {/* ANNOUNCEMENTS */}
      <div className="announcement-management-list">

        {filteredAnnouncements.length > 0 ? (
          filteredAnnouncements.map((announcement) => (
            <article
              className="announcement-management-card"
              key={announcement.id}
            >
              <div className="announcement-management-card-content">

                <div className="announcement-management-card-header">
                  <span className="announcement-management-label">
                    {announcement.label}
                  </span>

                  <span className="announcement-management-date">
                    {announcement.date}
                  </span>
                </div>

                <h2>{announcement.title}</h2>

                <p>{announcement.description}</p>

                <div className="announcement-management-category">
                  {announcement.category}
                </div>
              </div>

              <div className="announcement-management-actions">
                <button
                  type="button"
                  className="announcement-management-edit"
                  onClick={() =>
                    handleEdit(announcement)
                  }
                >
                  Edit
                </button>

                <button
                  type="button"
                  className="announcement-management-delete"
                  onClick={() =>
                    handleDelete(announcement.id)
                  }
                >
                  Delete
                </button>
              </div>
            </article>
          ))
        ) : (
          <div className="announcement-management-empty">
            <h3>No announcements found</h3>
            <p>
              There are no announcements matching your
              current search or category.
            </p>
          </div>
        )}

      </div>

    </section>
  )
}

export default AnnouncementManagement