import { Navigate } from 'react-router-dom'
import AdminDashboard from '../pages/admin/AdminDashboard.jsx'
import AdminUsersPage from '../pages/admin/AdminUsersPage.jsx'
import AdminClassesPage from '../pages/admin/AdminClassesPage.jsx'
import AdminSubjectsPage from '../pages/admin/AdminSubjectsPage.jsx'
import AdminAnnouncementsPage from '../pages/admin/AdminAnnouncementsPage.jsx'
import AdminReportsPage from '../pages/admin/AdminReportsPage.jsx'
import AdminSettingsPage from '../pages/admin/AdminSettingsPage.jsx'
import AdminSchedulePage from '../pages/admin/AdminSchedulePage.jsx'
import AdminMaterialsPage from '../pages/admin/AdminMaterialsPage.jsx'
import AdminAssignmentsPage from '../pages/admin/AdminAssignmentsPage.jsx'
import AdminQuizPage from '../pages/admin/AdminQuizPage.jsx'
import AdminAttendancePage from '../pages/admin/AdminAttendancePage.jsx'

export const adminRoutes = [
  { index: true, element: <AdminDashboard /> },
  { path: 'dashboard', element: <Navigate to="/admin" replace /> },
  { path: 'users', element: <AdminUsersPage /> },
  { path: 'classes', element: <AdminClassesPage /> },
  { path: 'subjects', element: <AdminSubjectsPage /> },
  { path: 'schedule', element: <AdminSchedulePage /> },
  { path: 'schedules', element: <Navigate to="/admin/schedule" replace /> },
  { path: 'materials', element: <AdminMaterialsPage /> },
  { path: 'assignments', element: <AdminAssignmentsPage /> },
  { path: 'quiz', element: <AdminQuizPage /> },
  { path: 'attendance', element: <AdminAttendancePage /> },
  { path: 'announcements', element: <AdminAnnouncementsPage /> },
  { path: 'reports', element: <AdminReportsPage /> },
  { path: 'settings', element: <AdminSettingsPage /> },
]
