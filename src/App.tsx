import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import type { ReactNode } from 'react'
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
import StudentManagement from './components/StudentManagement'
import AcademicRecordManagement from './components/AcademicRecordManagement'
import ScheduleManagement from './components/ScheduleManagement'
import AnnouncementManagement from './components/AnnouncementManagement'
import AdminSettings from './components/AdminSettings'

function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Sidebar />

      <main className="main-content">
        {children}
      </main>
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <div className="app">

        <Routes>

          {/* =========================================
              PUBLIC PAGES
          ========================================= */}

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/signup"
            element={<Signup />}
          />


          {/* =========================================
              STUDENT PAGES
          ========================================= */}

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <PortalLayout>
                  <Dashboard />
                </PortalLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <PortalLayout>
                  <Profile />
                </PortalLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/academics"
            element={
              <ProtectedRoute>
                <PortalLayout>
                  <Academics />
                </PortalLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/schedule"
            element={
              <ProtectedRoute>
                <PortalLayout>
                  <Schedule />
                </PortalLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/announcements"
            element={
              <ProtectedRoute>
                <PortalLayout>
                  <Announcements />
                </PortalLayout>
              </ProtectedRoute>
            }
          />


          {/* =========================================
              ADMIN PAGES
          ========================================= */}

          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <PortalLayout>
                  <AdminDashboard />
                </PortalLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/students"
            element={
              <ProtectedRoute>
                <PortalLayout>
                  <StudentManagement />
                </PortalLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/academics"
            element={
              <ProtectedRoute>
                <PortalLayout>
                  <AcademicRecordManagement />
                </PortalLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/schedule"
            element={
              <ProtectedRoute>
                <PortalLayout>
                  <ScheduleManagement />
                </PortalLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/announcements"
            element={
              <ProtectedRoute>
                <PortalLayout>
                  <AnnouncementManagement />
                </PortalLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/settings"
            element={
              <ProtectedRoute>
                <PortalLayout>
                  <AdminSettings />
                </PortalLayout>
              </ProtectedRoute>
            }
          />


          {/* =========================================
              DEFAULT ROUTES
          ========================================= */}

          <Route
            path="/"
            element={
              <Navigate
                to="/dashboard"
                replace
              />
            }
          />

          <Route
            path="*"
            element={
              <Navigate
                to="/dashboard"
                replace
              />
            }
          />

        </Routes>

      </div>
    </BrowserRouter>
  )
}

export default App