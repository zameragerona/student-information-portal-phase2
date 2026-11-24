import { useEffect, useMemo, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'

type ScheduleClass = [
  time: string,
  instructor: string,
  code: string,
  room: string
]

type ScheduleData = {
  major: string
  Monday: ScheduleClass[]
  Tuesday: ScheduleClass[]
  Wednesday: ScheduleClass[]
  Thursday: ScheduleClass[]
  Friday: ScheduleClass[]
}

const schedules: Record<string, ScheduleData> = {
  '3-1': {
    major: 'Networking',
    Monday: [
      ['7:00-8:00', 'N. Dioneda', 'IT 312', 'CCB Rm 6'],
      ['8:00-9:00', 'Ebdani, M', 'GEC 6', 'ICT rm 6'],
      ['11:00-12:00', 'YK. Malate', 'IT ST2', 'CCB Rm.3'],
      ['1:00-4:00', 'N. Eneria', 'IT 311', 'CCB Lab 4'],
    ],
    Tuesday: [
      ['7:00-9:00', 'N. Dioneda', 'IT 312', 'CCB Lab 3'],
      ['10:00-11:00', 'M. Dipad', 'CC 106', 'CCB Rm 2'],
      ['1:00-3:00', 'R. Grafia', 'IT 313', 'CCB rm.7'],
      ['3:00-4:00', 'BSIT 3-1', 'IT ST1', 'CCB Rm.2'],
      ['4:00-5:00', 'Ebdani M', 'GEC 6', 'ICT Rm 8'],
    ],
    Wednesday: [
      ['7:00-8:00', 'N. Eneria', 'IT 311', 'CCB Rm.7'],
      ['8:00-9:00', 'Ebdani, M', 'GEC 6', 'ICT rum 6'],
      ['9:00-10:00', 'BSIT 3-1', 'IT ST1', 'CHS Lab'],
      ['10:00-11:00', 'R. Grafia', 'IT 313', 'CCB Rm.7'],
      ['1:00-4:00', 'M. Dipad', 'CC 106', 'CCB Lab 1'],
      ['4:00-5:00', 'Ebdani M', 'GEC 6', 'ICT Rm 8'],
    ],
    Thursday: [
      ['7:00-8:00', 'N. Dioneda', 'IT 312', 'CCB Rm 6'],
      ['8:00-9:00', 'Ebdani, M', 'GEC 6', 'ICT rum 6'],
      ['10:00-1:00', 'YK. Malate', 'IT ST2', 'CCB Lab 4'],
      ['2:00-3:00', 'BSIT 3-1', 'IT ST1', 'CCB Rm.5'],
      ['4:00-5:00', 'Ebdani M', 'GEC 6', 'ICT Rm 8'],
    ],
    Friday: [
      ['8:00-10:00', 'BSIT 3-1', 'IT ST1', 'Network Lab'],
      ['11:00-12:00', 'N. Eneria', 'IT 311', 'CCB Rm.7'],
      ['1:00-2:00', 'M. Dipad', 'CC 106', 'CCB Rm 2'],
      ['3:00-4:00', 'YK. Malate', 'IT ST2', 'TBA'],
    ],
  },

  '3-2': {
    major: 'Networking',
    Monday: [
      ['7:00-10:00', 'YK. Malate', 'IT ST2', 'Network Lab'],
      ['11:00-12:00', 'N. Eneria', 'IT 311', 'CCB Rm.7'],
      ['1:00-2:00', 'Ebdani M.', 'GEC 6', 'ICT rm 9'],
      ['2:00-3:00', 'N. Dioneda', 'IT 312', 'CCB Rm 5'],
    ],
    Tuesday: [
      ['8:00-9:00', 'M. Dipad', 'CC 106', 'CCB Rm 2'],
      ['9:00-11:00', 'Ebdani, M', 'GEC 6', 'ICT rum 6'],
      ['11:00-12:00', 'R. Grafia', 'IT 313', 'CCB rm.7'],
      ['1:00-4:00', 'N. Eneria', 'IT 311', 'CHS Lab'],
    ],
    Wednesday: [
      ['7:00-10:00', 'N. Dioneda', 'IT 312', 'CCB Lab C'],
      ['11:00-1:00', 'YK. Malate', 'IT ST1', 'Network Lab'],
      ['2:00-3:00', 'Ebdani M.', 'GEC 6', 'ICT rm 9'],
      ['3:00-4:00', 'Ebdani M.', 'GEC 6', 'ICT rm 7'],
    ],
    Thursday: [
      ['7:00-10:00', 'M. Dipad', 'CC 106', 'CCB Lab 1'],
      ['11:00-12:00', 'N. Eneria', 'IT 311', 'CCB Rm.7'],
      ['1:00-3:00', 'R. Grafia', 'IT 313', 'CCB rm.7'],
      ['3:00-4:00', 'YK. Malate', 'IT ST2', 'CCB Rm.3'],
      ['4:00-5:00', 'YK. Malate', 'IT ST1', 'CCB Rm.3'],
    ],
    Friday: [
      ['8:00-9:00', 'N. Dioneda', 'IT 312', 'CCB Rm 6'],
      ['10:00-11:00', 'M. Dipad', 'CC 106', 'CCB Rm 1'],
      ['2:00-3:00', 'YK. Malate', 'IT ST1', 'TBA'],
      ['3:00-4:00', 'YK. Malate', 'IT ST2', 'CCB Rm.3'],
    ],
  },

  '3-3': {
    major: 'Web Development',
    Monday: [
      ['8:00-9:00', 'N. Dioneda', 'IT 312', 'CCB Rm 5'],
      ['10:00-1:00', 'C. Gabotero', 'IT ST2', 'CCB Lab 2'],
      ['2:00-4:00', 'M. Dipad', 'CC 106', 'CCB Rm.1'],
      ['4:00-5:00', 'J. Carezo', 'IT ST1', 'ICT Rm.8'],
    ],
    Tuesday: [
      ['7:00-9:00', 'N. Eneria', 'IT 313', 'CCB Rm.7'],
      ['10:00-1:00', 'R. Maldo', 'IT 311', 'CHS Lab'],
    ],
    Wednesday: [
      ['8:00-9:00', 'M. Ebdani', 'GEC 6', 'ICT Rm.6'],
      ['10:00-12:00', 'M. Dipad', 'CC 106', 'CCB Lab 1'],
      ['1:00-4:00', 'N. Dioneda', 'IT 312', 'CCB Lab 3'],
    ],
    Thursday: [
      ['8:00-9:00', 'M. Ebdani', 'GEC 6', 'ICT Rm.6'],
      ['10:00-1:00', 'J. Carezo', 'IT ST1', 'CCB Lab 2'],
      ['3:00-4:00', 'R. Maldo', 'IT 311', 'CCB Rm.7'],
    ],
    Friday: [
      ['7:00-8:00', 'N. Dioneda', 'IT 312', 'CCB Rm 6'],
      ['8:00-9:00', 'J. Carezo', 'IT ST1', 'TBA'],
      ['9:00-10:00', 'M. Dipad', 'CC 106', 'CCB Rm.1'],
      ['10:00-11:00', 'R. Maldo', 'IT 311', 'CCB Rm.7'],
      ['11:00-12:00', 'M. Ebdani', 'GEC 6', 'ICT Rm.6'],
      ['2:00-3:00', 'N. Eneria', 'IT 313', 'ICT Rm.6'],
      ['3:00-5:00', 'C. Gabotero', 'IT ST2', 'CCB Rm.6'],
    ],
  },

  '3-4': {
    major: 'Web Development',
    Monday: [
      ['7:00-10:00', 'N. Eneria', 'IT 312', 'CCB Lab 4'],
      ['1:00-2:00', 'J. Carezo', 'IT ST1', 'CCB Rm.7'],
      ['2:00-4:00', 'R. Maldo', 'IT 311', 'ICT Rm.7'],
    ],
    Tuesday: [
      ['10:00-1:00', 'C. Gabotero', 'IT ST2', 'CCB Lab 2'],
      ['2:00-3:00', 'M. Ebdani', 'GEC 6', 'ICT Rm 10'],
      ['4:00-7:00', 'C. Gabotero', 'CC 106', 'CCB Lab 1'],
    ],
    Wednesday: [
      ['8:00-9:00', 'N. Eneria', 'IT 313', 'CCB Rm.4'],
      ['10:00-1:00', 'J. Carezo', 'IT ST1', 'CCB Lab 2'],
      ['4:00-7:00', 'R. Maldo', 'IT 311', 'Network Lab'],
    ],
    Thursday: [
      ['7:00-9:00', 'N. Eneria', 'IT 312', 'CCB Rm.5'],
      ['9:00-10:00', 'N. Eneria', 'IT 313', 'CCB Rm.7'],
      ['1:00-2:00', 'C. Gabotero', 'CC 106', 'CCB Lab 1'],
      ['2:00-3:00', 'J. Carezo', 'IT ST1', 'CCB Rm.5'],
    ],
    Friday: [
      ['9:00-10:00', 'C. Gabotero', 'CC 106', 'ICT Rm.6'],
      ['10:00-12:00', 'M. Ebdani', 'GEC 6', 'TBA'],
      ['1:00-2:00', 'N. Eneria', 'IT 313', 'CCB Rm.7'],
      ['2:00-4:00', 'C. Gabotero', 'IT ST2', 'CCB Rm.3'],
    ],
  },

  '3-5': {
    major: 'Web Development',
    Monday: [
      ['7:00-9:00', 'K. Astillero', 'IT 313', 'ICT Rm.6'],
      ['11:00-12:00', 'J. Carezo', 'IT ST1', 'CCB Rm.4'],
      ['1:00-2:00', 'M. Dipad', 'CC 106', 'CCB Rm.5'],
      ['4:00-5:00', 'Ebdani, M', 'GEC 6', 'ICT RM.7'],
    ],
    Tuesday: [
      ['9:00-11:00', 'N. Eneria', 'IT 312', 'CCB Rm.4'],
      ['11:00-12:00', 'J. Carezo', 'IT ST1', 'CCB Rm.4'],
      ['1:00-4:00', 'M. Dipad', 'CC 106', 'CCB Lab 1'],
      ['4:00-7:00', 'R. Maldo', 'IT 311', 'CCB Lab 4'],
    ],
    Wednesday: [
      ['10:00-11:00', 'K. Astillero', 'IT 313', 'ICT Rm.6'],
      ['11:00-12:00', 'R. Maldo', 'IT 311', 'CCB Rm.5'],
      ['1:00-2:00', 'Ebdani, M', 'GEC 6', 'ICT RM.6'],
      ['4:00-7:00', 'C. Gabotero', 'IT ST2', 'CCB Lab 4'],
    ],
    Thursday: [
      ['10:00-11:00', 'C. Gabotero', 'IT ST2', 'CCB Rm.3'],
      ['11:00-12:00', 'R. Maldo', 'IT 311', 'CCB Rm.5'],
      ['1:00-4:00', 'N. Eneria', 'IT 312', 'CCB Lab 4'],
      ['4:00-7:00', 'J. Carezo', 'IT ST1', 'CCB Lab 1'],
    ],
    Friday: [
      ['9:00-10:00', 'C. Gabotero', 'IT ST2', 'CCB Rm.2'],
      ['2:00-3:00', 'M. Dipad', 'CC 106', 'CCB Rm 2'],
      ['3:00-4:00', 'Ebdani, M', 'GEC 6', 'ICT RM.6'],
    ],
  },
}

const dayColumns: Record<string, number> = {
  Monday: 2,
  Tuesday: 3,
  Wednesday: 4,
  Thursday: 5,
  Friday: 6,
}

const startHours: Record<string, number> = {
  '7:00': 7,
  '8:00': 8,
  '9:00': 9,
  '10:00': 10,
  '11:00': 11,
  '12:00': 12,
  '1:00': 13,
  '2:00': 14,
  '3:00': 15,
  '4:00': 16,
  '5:00': 17,
  '6:00': 18,
}

const endHours: Record<string, number> = {
  ...startHours,
  '7:00': 19,
}

const timeLabels = [
  '7:00-8:00',
  '8:00-9:00',
  '9:00-10:00',
  '10:00-11:00',
  '11:00-12:00',
  '12:00-1:00',
  '1:00-2:00',
  '2:00-3:00',
  '3:00-4:00',
  '4:00-5:00',
  '5:00-6:00',
  '6:00-7:00',
]

function getGridRow(time: string) {
  const start = time.split('-')[0].trim()
  return startHours[start] - 5
}

function getEndGridRow(time: string) {
  const end = time.split('-')[1].trim()
  const endHour = endHours[end]

  if (endHour === undefined) {
    return null
  }

  return endHour - 5
}

function ScheduleManagement() {
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)
  const [selectedSection, setSelectedSection] = useState('3-1')
  const [searchTerm, setSearchTerm] = useState('')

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

        setIsAdmin(
          adminSnapshot.exists() &&
          adminSnapshot.data().role === 'admin'
        )
      } catch (error) {
        console.error('Error checking account role:', error)
        setIsAdmin(false)
      } finally {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [])

  const filteredSections = useMemo(() => {
    const search = searchTerm.trim().toLowerCase()

    if (!search) {
      return Object.keys(schedules)
    }

    return Object.keys(schedules).filter((section) => {
      const schedule = schedules[section]

      return (
        section.toLowerCase().includes(search) ||
        schedule.major.toLowerCase().includes(search) ||
        Object.values(schedule).some((day) => {
          if (!Array.isArray(day)) return false

          return day.some((classData) =>
            classData.some((value) =>
              String(value).toLowerCase().includes(search)
            )
          )
        })
      )
    })
  }, [searchTerm])

  const selectedSchedule = schedules[selectedSection]

  const renderScheduleEntries = () => {
    if (!selectedSchedule) {
      return null
    }

    const entries: React.ReactNode[] = []

    const days = [
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
    ] as const

    days.forEach((day) => {
      selectedSchedule[day].forEach((classData, index) => {
        const [time, instructor, code, room] = classData

        const startRow = getGridRow(time)
        const endRow = getEndGridRow(time)

        if (!startRow || endRow === null) {
          return
        }

        entries.push(
          <div
            key={`${day}-${index}-${code}`}
            className="admin-schedule-entry"
            style={{
              gridColumn: dayColumns[day],
              gridRow: `${startRow} / ${endRow}`,
            }}
          >
            <strong>{code}</strong>
            <span>{instructor}</span>
            <small>{room}</small>
            <em>{time}</em>
          </div>
        )
      })
    })

    /* NOON BREAK ONLY FOR 3-5 */
    if (selectedSection === '3-5') {
      days.forEach((day) => {
        entries.push(
          <div
            key={`${day}-noon-break`}
            className="admin-schedule-entry admin-schedule-noon-break"
            style={{
              gridColumn: dayColumns[day],
              gridRow: '7 / 8',
            }}
          >
            <strong>NOON BREAK</strong>
          </div>
        )
      })
    }

    return entries
  }

  if (loading) {
    return (
      <section className="schedule-management-page">
        <div className="page-header">
          <p className="page-label">SCHEDULE MANAGEMENT</p>
          <h1>Schedule Management</h1>
          <p>Loading schedule information...</p>
        </div>
      </section>
    )
  }

  if (!isAdmin) {
    return (
      <section className="schedule-management-page">
        <div className="page-header">
          <p className="page-label">SCHEDULE MANAGEMENT</p>
          <h1>Access Denied</h1>
          <p>You do not have administrator permissions.</p>
        </div>
      </section>
    )
  }

  return (
    <section className="schedule-management-page">
      <div className="page-header">
        <p className="page-label">SCHEDULE MANAGEMENT</p>
        <h1>Schedule Management</h1>
        <p>
          View the class schedules assigned to each year level and block.
        </p>
      </div>

      <div className="schedule-management-toolbar">
        <div className="schedule-management-search">
          <span className="schedule-management-search-icon">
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
            placeholder="Search subject, code, instructor, room, or block..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          value={selectedSection}
          onChange={(e) => setSelectedSection(e.target.value)}
        >
          {filteredSections.length > 0 ? (
            filteredSections.map((section) => (
              <option key={section} value={section}>
                Block {section} — {schedules[section].major}
              </option>
            ))
          ) : (
            <option value="">No matching schedules</option>
          )}
        </select>
      </div>

      {selectedSchedule ? (
        <>
          <div className="schedule-management-assignment">
            <div>
              <span className="admin-panel-label">
                CLASS ASSIGNMENT
              </span>

              <h2>
                {selectedSchedule.major} • Block {selectedSection}
              </h2>

              <p>
                Bachelor of Science in Information Technology
              </p>
            </div>

            <div className="schedule-management-assignment-icon">
              ▦
            </div>
          </div>

          <section className="schedule-management-panel">
            <div className="schedule-management-sheet-header">
              <div>
                <p>
                  PROGRAM:{' '}
                  <strong>
                    BACHELOR OF SCIENCE IN INFORMATION TECHNOLOGY
                  </strong>
                </p>

                <p>
                  YEAR & SECTION:{' '}
                  <strong>{selectedSection}</strong>
                </p>
              </div>

              <div className="schedule-management-ceremony-info">
                <span>
                  Flag Raising Ceremony:{' '}
                  <strong>7:30 AM (Monday)</strong>
                </span>

                <span>
                  Flag Lowering Ceremony:{' '}
                  <strong>4:45 PM (Friday)</strong>
                </span>
              </div>
            </div>

            <div className="schedule-management-grid-wrapper">
              <div className="schedule-management-grid">
                <div
                  className="schedule-management-grid-cell schedule-management-time-header"
                  style={{
                    gridColumn: 1,
                    gridRow: 1,
                  }}
                >
                  Time
                </div>

                {[
                  'Monday',
                  'Tuesday',
                  'Wednesday',
                  'Thursday',
                  'Friday',
                ].map((day, index) => (
                  <div
                    key={day}
                    className="schedule-management-grid-cell schedule-management-day-header"
                    style={{
                      gridColumn: index + 2,
                      gridRow: 1,
                    }}
                  >
                    {day}
                  </div>
                ))}

                {timeLabels.map((time, index) => (
                  <div
                    key={time}
                    className="schedule-management-time-label"
                    style={{
                      gridColumn: 1,
                      gridRow: index + 2,
                    }}
                  >
                    {time}
                  </div>
                ))}

                {renderScheduleEntries()}
              </div>
            </div>
          </section>
        </>
      ) : (
        <div className="schedule-management-empty">
          <h3>No schedule found</h3>
          <p>
            No schedule matches your current search.
          </p>
        </div>
      )}

      <section className="schedule-management-note">
        <div className="schedule-management-note-header">
          <div>
            <p className="admin-panel-label">INFORMATION</p>
            <h2>About Schedule Management</h2>
          </div>
        </div>

        <p>
          This page uses the same schedule assignments displayed on the
          student account.
        </p>

        <p>
          Select a block above to view its complete Monday-to-Friday
          schedule.
        </p>
      </section>
    </section>
  )
}

export default ScheduleManagement