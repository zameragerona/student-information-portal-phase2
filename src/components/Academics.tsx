function Academics() {
  return (
    <section className="academics-page">
      <div className="page-header">
        <p className="page-label">ACADEMIC INFORMATION</p>
        <h1>Academic Records</h1>
        <p className="page-subtitle">
          View your academic information and records.
        </p>
      </div>

      <div className="academic-summary">
        <div className="academic-card">
          <span className="card-label">CURRENT YEAR</span>
          <h2>3rd Year</h2>
          <p>Current year level</p>
        </div>

        <div className="academic-card">
          <span className="card-label">CURRENT BLOCK</span>
          <h2>Block 3</h2>
          <p>Current class block</p>
        </div>

        <div className="academic-card">
          <span className="card-label">STATUS</span>
          <h2>Regular</h2>
          <p>Current student status</p>
        </div>
      </div>

      <div className="academic-record-card">
        <div className="academic-record-header">
          <h2>Academic Record</h2>
          <span>Sample Data</span>
        </div>

        <div className="academic-table-wrapper">
          <table className="academic-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Units</th>
                <th>Grade</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>Programming</td>
                <td>3</td>
                <td>—</td>
                <td>In Progress</td>
              </tr>

              <tr>
                <td>Database Management</td>
                <td>3</td>
                <td>—</td>
                <td>In Progress</td>
              </tr>

              <tr>
                <td>Web Development</td>
                <td>3</td>
                <td>—</td>
                <td>In Progress</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

export default Academics