import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { RecordingPlayerProvider } from './context/RecordingPlayerContext'
import { GuestRoute } from './components/auth/GuestRoute'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { StudentLayout } from './components/layout/StudentLayout'
import { LiveClassPlayer } from './components/live-classes/LiveClassPlayer'
import { RecordingPlayer } from './components/recordings/RecordingPlayer'
import { StudentCoursePage } from './pages/student/StudentCoursePage'
import { StudentDashboardPage } from './pages/student/StudentDashboardPage'
import { StudentLiveClassesPage } from './pages/student/StudentLiveClassesPage'
import { StudentLoginPage } from './pages/student/StudentLoginPage'
import { StudentNotFoundPage } from './pages/student/StudentNotFoundPage'
import { StudentProfilePage } from './pages/student/StudentProfilePage'
import { StudentRecordingsPage } from './pages/student/StudentRecordingsPage'
import { StudentSetupMpinPage } from './pages/student/StudentSetupMpinPage'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <RecordingPlayerProvider>
          <Routes>
            <Route path="/" element={<Navigate to="/student/login" replace />} />

            <Route
              path="/student/login"
              element={
                <GuestRoute>
                  <StudentLoginPage />
                </GuestRoute>
              }
            />

            <Route
              path="/student/setup-mpin"
              element={
                <GuestRoute>
                  <StudentSetupMpinPage />
                </GuestRoute>
              }
            />

            <Route
              element={
                <ProtectedRoute>
                  <StudentLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/student/dashboard" element={<StudentDashboardPage />} />
              <Route path="/student/course" element={<StudentCoursePage />} />
              <Route
                path="/student/live-classes"
                element={<StudentLiveClassesPage />}
              />
              <Route path="/student/recordings" element={<StudentRecordingsPage />} />
              <Route path="/student/profile" element={<StudentProfilePage />} />
              <Route path="*" element={<StudentNotFoundPage />} />
            </Route>
          </Routes>
          <RecordingPlayer />
          <LiveClassPlayer />
        </RecordingPlayerProvider>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
