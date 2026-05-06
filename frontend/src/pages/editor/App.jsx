import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { ClinicProvider, useClinic } from './contexts/ClinicContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Patients from './pages/Patients'
import Appointments from './pages/Appointments'
import Dentists from './pages/Dentists'
import Invoices from './pages/Invoices'
import Onboarding from './pages/Onboarding'
import Settings from './pages/Settings'
import PublicWebsite from './pages/PublicWebsite'
import Bookings from './pages/Bookings'
import VisualEditor from './pages/editor/VisualEditor'
import SuperAdminLogin from './pages/SuperAdminLogin'
import SuperAdminDashboard from './pages/SuperAdminDashboard'
import './style.css'

const queryClient = new QueryClient()

function ProtectedAdminRoute({ children }) {
  const { isAuthenticated, clinicId, isSuperAdmin } = useAuth()
  const { hasClinic, loading } = useClinic()

  if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><p style={{ color: '#64748b' }}>Cargando...</p></div>

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />
  }
  if (!hasClinic && !clinicId) {
    return <Navigate to="/onboarding" replace />
  }

  return children
}

function ProtectedSuperAdminRoute({ children }) {
  const { isAuthenticated, isSuperAdmin } = useAuth()

  if (!isAuthenticated || !isSuperAdmin) {
    return <Navigate to="/superadmin/login" replace />
  }
  return children
}

function AppContent() {
  return (
    <Router>
      <Routes>
        {/* ════════════════════════════════════════════
           WEBSITE PÚBLICO - Lo que ven los pacientes
           ════════════════════════════════════════════ */}
        <Route path="/w/:subdomain" element={<PublicWebsite />} />

        {/* ════════════════════════════════════════════
           SUPER ADMIN - Dueño de la plataforma
           ════════════════════════════════════════════ */}
        <Route path="/superadmin/login" element={<SuperAdminLogin />} />
        <Route path="/superadmin/*" element={
          <ProtectedSuperAdminRoute>
            <SuperAdminDashboard />
          </ProtectedSuperAdminRoute>
        } />

        {/* ════════════════════════════════════════════
           ONBOARDING - Crear nueva clínica
           ════════════════════════════════════════════ */}
        <Route path="/onboarding" element={<Onboarding />} />

        {/* ════════════════════════════════════════════
           PANEL ADMIN - Clientes (dentistas)
           ════════════════════════════════════════════ */}
        <Route path="/admin/login" element={<Login />} />

        <Route path="/admin" element={
          <ProtectedAdminRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedAdminRoute>
        } />

        <Route path="/admin/patients" element={
          <ProtectedAdminRoute>
            <Layout><Patients /></Layout>
          </ProtectedAdminRoute>
        } />

        <Route path="/admin/appointments" element={
          <ProtectedAdminRoute>
            <Layout><Appointments /></Layout>
          </ProtectedAdminRoute>
        } />

        <Route path="/admin/dentists" element={
          <ProtectedAdminRoute>
            <Layout><Dentists /></Layout>
          </ProtectedAdminRoute>
        } />

        <Route path="/admin/invoices" element={
          <ProtectedAdminRoute>
            <Layout><Invoices /></Layout>
          </ProtectedAdminRoute>
        } />

        <Route path="/admin/settings" element={
          <ProtectedAdminRoute>
            <Layout><Settings /></Layout>
          </ProtectedAdminRoute>
        } />

        <Route path="/admin/bookings" element={
          <ProtectedAdminRoute>
            <Layout><Bookings /></Layout>
          </ProtectedAdminRoute>
        } />

        <Route path="/admin/editor" element={
          <ProtectedAdminRoute>
            <Layout><VisualEditor /></Layout>
          </ProtectedAdminRoute>
        } />

        {/* Default: Admin Login */}
        <Route path="*" element={<Navigate to="/admin/login" />} />
      </Routes>
    </Router>
  )
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ClinicProvider>
          <AppContent />
        </ClinicProvider>
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App
