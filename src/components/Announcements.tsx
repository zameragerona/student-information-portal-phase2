function Announcements() {
  return (
    <section className="announcements-page">
      <div className="page-header">
        <p className="page-label">STUDENT UPDATES</p>
        <h1>Announcements</h1>
        <p className="page-subtitle">
          Check the latest announcements and updates.
        </p>
      </div>

      <div className="announcement-list">

        <div className="announcement-card">
          <div className="announcement-header">
            <span className="announcement-label">GENERAL</span>
            <span className="announcement-date">November 2026</span>
          </div>

          <h2>Welcome to the SORSU Student Portal</h2>

          <p>
            Welcome to the SORSU Student Portal. Students can use this
            portal to access their profile, academic records, class
            schedule, and important announcements.
          </p>
        </div>

        <div className="announcement-card">
          <div className="announcement-header">
            <span className="announcement-label">ACADEMIC</span>
            <span className="announcement-date">November 2026</span>
          </div>

          <h2>Academic Records Update</h2>

          <p>
            Students are encouraged to regularly check their academic
            information and records through the student portal.
          </p>
        </div>

        <div className="announcement-card">
          <div className="announcement-header">
            <span className="announcement-label">NOTICE</span>
            <span className="announcement-date">November 2026</span>
          </div>

          <h2>Check Your Class Schedule</h2>

          <p>
            Please check your assigned class schedule and make sure that
            your schedule information is correct.
          </p>
        </div>

      </div>
    </section>
  )
}

export default Announcements