import { Navigate } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import AdminDashboard from '../pages/admin/AdminDashboard'
import AdminUsersPage from '../pages/admin/AdminUsersPage'
import AdminClassesPage from '../pages/admin/AdminClassesPage'
import AdminSubjectsPage from '../pages/admin/AdminSubjectsPage'
import AdminAnnouncementsPage from '../pages/admin/AdminAnnouncementsPage'
import AdminReportsPage from '../pages/admin/AdminReportsPage'
import AdminSettingsPage from '../pages/admin/AdminSettingsPage'
import ProtectedRoute from './ProtectedRoute'

export const adminRoutes = {
  element: <ProtectedRoute role="admin" />,
  children: [{
    path: '/admin', element: <AdminLayout />,
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: <AdminDashboard /> },
      { path: 'users', element: <AdminUsersPage /> },
      { path: 'classes', element: <AdminClassesPage /> },
      { path: 'subjects', element: <AdminSubjectsPage /> },
      { path: 'announcements', element: <AdminAnnouncementsPage /> },
      { path: 'reports', element: <AdminReportsPage /> },
      { path: 'settings', element: <AdminSettingsPage /> },
    ],
  }],
}
