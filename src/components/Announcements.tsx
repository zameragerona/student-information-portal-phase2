import { useEffect, useState } from 'react'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '../firebase'
import PortalTopbar from './PortalTopbar'

interface Announcement {
  id: string
  category: string
  label: string
  date: string
  title: string
  description: string
}

function Announcements() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadAnnouncements() {
      try {
        const announcementsRef = collection(db, 'announcements')
        const snapshot = await getDocs(announcementsRef)

        const data: Announcement[] = snapshot.docs.map(
          (announcementDoc) => {
            const announcementData = announcementDoc.data()

            return {
              id: announcementDoc.id,
              title: announcementData.title || '',
              description: announcementData.description || '',
              category: announcementData.category || 'academic',
              label: announcementData.label || 'ACADEMIC',
              date: announcementData.date || '',
            }
          }
        )

        setAnnouncements(data)
      } catch (error) {
        console.error('Error loading announcements:', error)
      } finally {
        setLoading(false)
      }
    }

    loadAnnouncements()
  }, [])

  const filteredAnnouncements = announcements.filter(
    (announcement) => {
      const search = searchTerm.toLowerCase()

      const matchesSearch =
        announcement.title.toLowerCase().includes(search) ||
        announcement.description.toLowerCase().includes(search) ||
        announcement.label.toLowerCase().includes(search)

      const matchesCategory =
        selectedCategory === 'all' ||
        announcement.category === selectedCategory

      return matchesSearch && matchesCategory
    }
  )

  return (
    <section className="announcements-page">
      <PortalTopbar title="Announcements" />

      <p className="page-subtitle">
        Check the latest announcements and updates.
      </p>

      {/* SEARCH AND FILTER */}
      <div className="announcement-toolbar">
        <div className="announcement-search-wrapper">
          <span className="announcement-search-icon">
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
            className="announcement-search"
            placeholder="Search announcements or events..."
            value={searchTerm}
            onChange={(e) =>
              setSearchTerm(e.target.value)
            }
          />
        </div>

        <select
          className="announcement-filter"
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
      </div>

      {/* ANNOUNCEMENT LIST */}
      <div className="announcement-list">
        {loading ? (
          <div className="announcement-empty">
            <h3>Loading announcements...</h3>
            <p>
              Please wait while we load the latest announcements.
            </p>
          </div>
        ) : filteredAnnouncements.length > 0 ? (
          filteredAnnouncements.map((announcement) => (
            <div
              className="announcement-card"
              key={announcement.id}
            >
              <div className="announcement-header">
                <span className="announcement-label">
                  {announcement.label}
                </span>

                <span className="announcement-date">
                  {announcement.date}
                </span>
              </div>

              <h2>{announcement.title}</h2>

              <p>{announcement.description}</p>
            </div>
          ))
        ) : (
          <div className="announcement-empty">
            <h3>No announcements found</h3>
            <p>
              No announcements match your search or selected
              category.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

export default Announcements