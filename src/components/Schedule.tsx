function Schedule() {
  return (
    <section className="schedule-page">
      <div className="page-header">
        <p className="page-label">CLASS INFORMATION</p>
        <h1>Class Schedule</h1>
        <p className="page-subtitle">
          View your assigned class schedule.
        </p>
      </div>

      <div className="schedule-card">
        <div className="schedule-card-header">
          <div>
            <h2>Weekly Schedule</h2>
            <p>Sample schedule for the current semester.</p>
          </div>

          <span>Sample Data</span>
        </div>

        <div className="schedule-table-wrapper">
          <table className="schedule-table">
            <thead>
              <tr>
                <th>Day</th>
                <th>Time</th>
                <th>Subject</th>
                <th>Room</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>Monday</td>
                <td>8:00 AM – 10:00 AM</td>
                <td>Programming</td>
                <td>Room 101</td>
              </tr>

              <tr>
                <td>Tuesday</td>
                <td>10:00 AM – 12:00 PM</td>
                <td>Database Management</td>
                <td>Room 102</td>
              </tr>

              <tr>
                <td>Wednesday</td>
                <td>1:00 PM – 3:00 PM</td>
                <td>Web Development</td>
                <td>Computer Laboratory</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

export default Schedule