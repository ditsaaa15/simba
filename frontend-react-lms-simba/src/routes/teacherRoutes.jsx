import { Navigate } from 'react-router-dom'
import TeacherDashboard from '../pages/teacher/TeacherDashboard.jsx'
import ClassesPage from '../pages/teacher/ClassesPage.jsx'
import ClassDetailPage from '../pages/teacher/ClassDetailPage.jsx'
import MaterialsPage from '../pages/teacher/MaterialsPage.jsx'
import MaterialFormPage from '../pages/teacher/MaterialFormPage.jsx'
import MaterialDetailPage from '../pages/teacher/MaterialDetailPage.jsx'
import AssignmentsPage from '../pages/teacher/AssignmentsPage.jsx'
import AssignmentManagePage from '../pages/teacher/AssignmentManagePage.jsx'
import AssignmentFormPage from '../pages/teacher/AssignmentFormPage.jsx'
import AssignmentDetailPage from '../pages/teacher/AssignmentDetailPage.jsx'
import GradeRecapPage from '../pages/teacher/GradeRecapPage.jsx'
import SchedulePage from '../pages/teacher/SchedulePage.jsx'
import AttendancePage from '../pages/teacher/AttendancePage.jsx'
import QuizPage from '../pages/teacher/QuizPage.jsx'
import LedgerPage from '../pages/teacher/LedgerPage.jsx'
import ProfilePage from '../pages/teacher/ProfilePage.jsx'

export const teacherRoutes = [
  { index: true, element: <TeacherDashboard /> },
  { path: 'dashboard', element: <Navigate to="/teacher" replace /> },
  { path: 'classes', element: <ClassesPage /> },
  { path: 'classes/:id', element: <ClassDetailPage /> },
  { path: 'materials', element: <MaterialsPage /> },
  { path: 'materials/new', element: <MaterialFormPage /> },
  { path: 'materials/:id', element: <MaterialDetailPage /> },
  { path: 'materials/:id/edit', element: <MaterialFormPage /> },
  { path: 'assignments', element: <AssignmentsPage /> },
  { path: 'assignments/manage', element: <AssignmentManagePage /> },
  { path: 'assignments/new', element: <AssignmentFormPage /> },
  { path: 'assignments/:id', element: <AssignmentDetailPage /> },
  { path: 'assignments/:id/edit', element: <AssignmentFormPage /> },
  { path: 'grading', element: <LedgerPage /> },
  { path: 'grading/recap', element: <GradeRecapPage /> },
  { path: 'schedule', element: <SchedulePage /> },
  { path: 'attendance', element: <AttendancePage /> },
  { path: 'quiz', element: <QuizPage /> },
  { path: 'profile', element: <ProfilePage /> },
]
