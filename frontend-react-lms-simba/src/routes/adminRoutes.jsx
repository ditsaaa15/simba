import { Navigate } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import AdminDashboard from '../pages/admin/AdminDashboard'
import AdminUsersPage from '../pages/admin/AdminUsersPage'
import AdminClassesPage from '../pages/admin/AdminClassesPage'
import AdminSubjectsPage from '../pages/admin/AdminSubjectsPage'
import AdminAnnouncementsPage from '../pages/admin/AdminAnnouncementsPage'
import AdminReportsPage from '../pages/admin/AdminReportsPage'
import AdminSettingsPage from '../pages/admin/AdminSettingsPage'
import AdminComingSoon from '../pages/admin/AdminComingSoon'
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
      { path: 'schedule', element: <AdminComingSoon title="Jadwal & Kalender KBM" description="Jadwal sekolah dan kalender kegiatan belajar mengajar." /> },
      { path: 'materials', element: <AdminComingSoon title="Materi & Silabus Satdik" description="Master bank materi dan modul ajar." /> },
      { path: 'assignments', element: <AdminComingSoon title="Bank Tugas & Evaluasi" description="Pantau tugas dan evaluasi seluruh mata pelajaran." /> },
      { path: 'quiz', element: <AdminComingSoon title="Kuis Form & CBT" description="Pantau kuis Google Form dan asesmen CBT." /> },
      { path: 'attendance', element: <AdminComingSoon title="Monitoring Presensi" description="Pantau presensi dan audit kehadiran sekolah." /> },
      { path: 'announcements', element: <AdminAnnouncementsPage /> },
      { path: 'reports', element: <AdminReportsPage /> },
      { path: 'settings', element: <AdminSettingsPage /> },
    ],
  }],
}
