
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './App.css'

import Sidebar from './components/Sidebar'
import ProtectedRoute from './components/ProtectedRoute'
import Dashboard from './components/Dashboard'
import Profile from './components/Profile'
import Academics from './components/Academics'
import Schedule from './components/Schedule'
import Announcements from './components/Announcements'
import Login from './components/Login'
import Signup from './components/Signup'
import AdminDashboard from './components/AdminDashboard'

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Routes>
          {/* Public pages */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Student and administrator pages */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Sidebar />
                <main className="main-content">
                  <Dashboard />
                </main>
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Sidebar />
                <main className="main-content">
                  <Profile />
                </main>
              </ProtectedRoute>
            }
          />

          <Route
            path="/academics"
            element={
              <ProtectedRoute>
                <Sidebar />
                <main className="main-content">
                  <Academics />
                </main>
              </ProtectedRoute>
            }
          />

          <Route
            path="/schedule"
            element={
              <ProtectedRoute>
                <Sidebar />
                <main className="main-content">
                  <Schedule />
                </main>
              </ProtectedRoute>
            }
          />

          <Route
            path="/announcements"
            element={
              <ProtectedRoute>
                <Sidebar />
                <main className="main-content">
                  <Announcements />
                </main>
              </ProtectedRoute>
            }
          />

          {/* Administrator page */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <Sidebar />
                <main className="main-content">
                  <AdminDashboard />
                </main>
              </ProtectedRoute>
            }
          />

          {/* Default route */}
          <Route
            path="/"
            element={<Navigate to="/dashboard" replace />}
          />

          {/* Unknown route */}
          <Route
            path="*"
            element={<Navigate to="/dashboard" replace />}
          />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App
