import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Box } from '@chakra-ui/react'
import AdminDashboard from './pages/AdminDashboard.jsx'
import PatientLanding from './pages/PatientLanding.jsx'
import BookingPage from './pages/BookingPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

function App() {
  return (
    <Router>
      <Box minH="100vh" bg="gray.50">
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/booking/:slotId" element={<BookingPage />} />
          <Route path="/" element={<PatientLanding />} />
          
          {/* Protected routes - require authentication */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Box>
    </Router>
  )
}

export default App

