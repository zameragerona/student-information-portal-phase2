
import { useEffect, useMemo, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'
import PortalTopbar from './PortalTopbar'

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

type StudentData = {
  yearLevel?: string
  block?: string | number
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

function getSection(yearLevel?: string, block?: string | number) {
  const yearNumbers: Record<string, string> = {
    '1st Year': '1',
    '2nd Year': '2',
    '3rd Year': '3',
    '4th Year': '4',
  }

  const yearNumber = yearNumbers[yearLevel || '']
  const blockNumber = String(block || '')

  if (!yearNumber || !/^[1-5]$/.test(blockNumber)) {
    return ''
  }

  return `${yearNumber}-${blockNumber}`
}

function Schedule() {
  const [student, setStudent] = useState<StudentData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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
          setStudent(studentSnapshot.data() as StudentData)
        } else {
          setError('Student information could not be found.')
        }
      } catch (err) {
        console.error('Error loading student schedule:', err)
        setError('Unable to load your schedule.')
      } finally {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [])

  const studentSection = useMemo(() => {
    return getSection(student?.yearLevel, student?.block)
  }, [student])

  const selectedSchedule = studentSection
    ? schedules[studentSection]
    : undefined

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
            className="schedule-entry"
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

    if (studentSection === '3-4' || studentSection === '3-5') {
      days.forEach((day) => {
        entries.push(
          <div
            key={`${day}-noon-break`}
            className="schedule-entry schedule-noon-break"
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

  return (
    <section className="dashboard schedule-page">
      <PortalTopbar title="Class Schedule" />

      <style>{`
        .schedule-page .schedule-heading {
          margin-bottom: 22px;
        }

        .schedule-page .schedule-heading h1 {
          margin: 7px 0;
          font-size: 27px;
        }

        .schedule-page .schedule-heading p {
          margin: 0;
          color: #94a3b8;
          font-size: 13px;
          line-height: 1.6;
        }

        .schedule-page .schedule-assignment {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 20px;
        }

        .schedule-page .schedule-assignment h2 {
          margin: 8px 0;
        }

        .schedule-page .schedule-assignment p {
          color: #94a3b8;
          font-size: 13px;
        }

        .schedule-page .assignment-icon {
          font-size: 32px;
          color: #00d9ff;
          padding: 12px;
        }

        .schedule-page .schedule-unavailable {
          text-align: center;
          padding: 45px 20px;
          margin-bottom: 20px;
        }

        .schedule-page .unavailable-icon {
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 15px;
          border-radius: 50%;
          background: rgba(255, 180, 0, 0.12);
          border: 1px solid rgba(255, 180, 0, 0.4);
          color: #ffc857;
          font-size: 25px;
          font-weight: bold;
        }

        .schedule-page .schedule-unavailable h2 {
          margin-bottom: 10px;
        }

        .schedule-page .schedule-unavailable p {
          margin-bottom: 8px;
          color: #cbd5e1;
        }

        .schedule-page .schedule-unavailable span {
          color: #94a3b8;
          font-size: 13px;
        }

        .schedule-page .schedule-panel {
          width: 100%;
          background: #111a2b;
          border: 1px solid #263b55;
          border-radius: 12px;
          overflow: hidden;
          margin-bottom: 22px;
        }

        .schedule-page .schedule-sheet-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
          padding: 22px 24px;
          border-bottom: 1px solid #263b55;
          background: #101a2d;
        }

        .schedule-page .schedule-sheet-header p {
          margin: 4px 0;
          color: #94a3b8;
          font-size: 11px;
          text-transform: uppercase;
        }

        .schedule-page .schedule-sheet-header strong {
          color: #ffffff;
        }

        .schedule-page .ceremony-info {
          display: flex;
          flex-direction: column;
          gap: 5px;
          text-align: right;
          color: #94a3b8;
          font-size: 11px;
        }

        .schedule-page .ceremony-info strong {
          color: #00d9ff;
        }

        .schedule-page .schedule-grid-wrapper {
          width: 100%;
          overflow-x: auto;
          background: #0d1524;
        }

        .schedule-page .schedule-grid {
          position: relative;
          display: grid;
          grid-template-columns: 100px repeat(5, minmax(0, 1fr));
          grid-template-rows: 48px repeat(12, 58px);
          min-width: 965px;
          border-left: 1px solid #263b55;
          border-top: 1px solid #263b55;
        }

        .schedule-page .schedule-grid-cell {
          display: flex;
          align-items: center;
          justify-content: center;
          border-right: 1px solid #263b55;
          border-bottom: 1px solid #263b55;
          box-sizing: border-box;
        }

        .schedule-page .schedule-time-header,
        .schedule-page .schedule-day-header {
          background: #111d31;
          color: #00d9ff;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
        }

        .schedule-page .schedule-time-label {
          z-index: 3;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #0f192a;
          border-right: 1px solid #263b55;
          border-bottom: 1px solid #263b55;
          color: #cbd5e1;
          font-size: 10px;
          font-weight: 600;
          white-space: nowrap;
        }

        .schedule-page .schedule-entry {
          z-index: 5;
          margin: 3px;
          padding: 6px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          overflow: hidden;
          border-radius: 7px;
          background: rgba(0, 217, 255, 0.10);
          border: 1px solid rgba(0, 217, 255, 0.35);
          color: #ffffff;
        }

        .schedule-page .schedule-entry strong {
          display: block;
          color: #00d9ff;
          font-size: 10px;
          line-height: 1.2;
          margin-bottom: 2px;
        }

        .schedule-page .schedule-entry span {
          display: block;
          color: #e2e8f0;
          font-size: 9px;
          line-height: 1.2;
        }

        .schedule-page .schedule-entry small {
          display: block;
          color: #94a3b8;
          font-size: 8px;
          line-height: 1.2;
          margin-top: 2px;
        }

        .schedule-page .schedule-entry em {
          display: block;
          color: #94a3b8;
          font-size: 7px;
          font-style: normal;
          margin-top: 2px;
        }

        .schedule-page .schedule-noon-break {
          background: rgba(148, 163, 184, 0.07);
          border: 1px dashed rgba(148, 163, 184, 0.35);
        }

        .schedule-page .schedule-noon-break strong {
          color: #94a3b8;
          font-size: 9px;
        }

        .schedule-page .schedule-entry:hover {
          z-index: 10;
          transform: scale(1.01);
          box-shadow: 0 0 15px rgba(0, 217, 255, 0.18);
        }

        .schedule-page .schedule-note {
          margin-bottom: 22px;
        }

        .schedule-page .schedule-note > p {
          margin: 0 20px 12px;
          color: #94a3b8;
          font-size: 12px;
          line-height: 1.7;
        }

        .schedule-page .schedule-note > p:last-child {
          margin-bottom: 20px;
        }

        @media (max-width: 900px) {
          .schedule-page .schedule-sheet-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .schedule-page .ceremony-info {
            text-align: left;
          }
        }

        @media (max-width: 768px) {
          .schedule-page .schedule-assignment {
            align-items: flex-start;
          }

          .schedule-page .schedule-sheet-header {
            padding: 18px;
          }
        }

        @media (max-width: 480px) {
          .schedule-page .schedule-grid {
            min-width: 965px;
          }
        }
      `}</style>

      <div className="panel schedule-assignment">
        <div>
          <span className="panel-label">YOUR CLASS ASSIGNMENT</span>

          <h2>
            {loading
              ? 'Loading...'
              : student?.yearLevel && student?.block
                ? `${student.yearLevel} • Block ${student.block}`
                : 'Assignment Information Missing'}
          </h2>

          <p>
            {loading
              ? 'Loading your assigned class schedule...'
              : selectedSchedule
                ? selectedSchedule.major
                : 'Your assigned schedule is not available yet.'}
          </p>
        </div>

        <div className="assignment-icon">▦</div>
      </div>

      {error ? (
        <div className="panel schedule-unavailable">
          <div className="unavailable-icon">!</div>

          <h2>Schedule Not Available Yet</h2>

          <p>{error}</p>

          <span>Please check again once the schedule has been updated.</span>
        </div>
      ) : !loading && !selectedSchedule ? (
        <div className="panel schedule-unavailable">
          <div className="unavailable-icon">!</div>

          <h2>Schedule Not Available Yet</h2>

          <p>
            The class schedule for your assigned year level and block has not
            been added to the portal yet.
          </p>

          <span>Please check again once the schedule has been updated.</span>
        </div>
      ) : (
        <section className="panel schedule-panel">
          <div className="schedule-sheet-header">
            <div>
              <p>
                PROGRAM:{' '}
                <strong>
                  BACHELOR OF SCIENCE IN INFORMATION TECHNOLOGY
                </strong>
              </p>

              <p>
                YEAR & SECTION:{' '}
                <strong>{studentSection || 'Loading...'}</strong>
              </p>
            </div>

            <div className="ceremony-info">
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

          <div className="schedule-grid-wrapper">
            <div className="schedule-grid">
              <div
                className="schedule-grid-cell schedule-time-header"
                style={{
                  gridColumn: 1,
                  gridRow: 1,
                }}
              >
                Time
              </div>

              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(
                (day, index) => (
                  <div
                    key={day}
                    className="schedule-grid-cell schedule-day-header"
                    style={{
                      gridColumn: index + 2,
                      gridRow: 1,
                    }}
                  >
                    {day}
                  </div>
                )
              )}

              {timeLabels.map((time, index) => (
                <div
                  key={time}
                  className="schedule-time-label"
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
      )}

      <section className="panel schedule-note">
        <div className="panel-header">
          <div>
            <p className="panel-label">INFORMATION</p>
            <h2>About Your Class Schedule</h2>
          </div>
        </div>

        <p>
          Your class schedule is automatically displayed based on the year
          level and block assigned to your student account.
        </p>

        <p>
          If your schedule is not yet available, it means the corresponding
          class schedule has not been added to the portal.
        </p>
      </section>

      <footer className="dashboard-footer">
        <p>
          © 2026 Sorsogon State University - Bulan Campus. All Rights
          Reserved.
        </p>
      </footer>
    </section>
  )
}

export default Schedule
