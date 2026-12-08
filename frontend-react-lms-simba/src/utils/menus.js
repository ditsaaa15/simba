import { LayoutDashboard, BookOpen, ClipboardList, GraduationCap, CalendarDays, Users, School, Settings, FileBarChart, Megaphone, UserRound, FileText, UserCheck, FileCheck2, CircleHelp } from 'lucide-react'

// soon: true = modul belum dibuat (fase berikutnya), ditampilkan nonaktif.
export const roleMenus = {
  student: [
    { label: 'Dashboard', to: '/student', icon: LayoutDashboard },
    { label: 'Kelas Saya', to: '/student/classes', icon: School },
    { label: 'Materi', to: '/student/materials', icon: BookOpen },
    { label: 'Tugas', to: '/student/tasks', icon: ClipboardList },
    { label: 'Nilai', to: '/student/grades', icon: GraduationCap },
    { label: 'Jadwal', to: '/student/schedule', icon: CalendarDays },
    { label: 'Pengumuman', to: '/student/announcements', icon: Megaphone },
    { label: 'Profil', to: '/student/profile', icon: UserRound },
  ],
  teacher: [
    { label: 'Dashboard', to: '/teacher', icon: LayoutDashboard },
    { label: 'Jadwal Mengajar', to: '/teacher/schedule', icon: CalendarDays },
    { label: 'Kelas', to: '/teacher/classes', icon: School },
    { label: 'Manajemen Modul', to: '/teacher/materials', icon: BookOpen },
    { label: 'Bank Tugas & Evaluasi', to: '/teacher/assignments', icon: ClipboardList },
    { label: 'Presensi KBM', to: '/teacher/attendance', icon: UserCheck },
    { label: 'Buku Nilai & Leger', to: '/teacher/grading', icon: FileCheck2 },
    { label: 'Kuis Form CBT', to: '/teacher/quiz', icon: CircleHelp },
    { label: 'Profil & Pengaturan', to: '/teacher/profile', icon: Settings },
  ],
  admin: [
    { label: 'Dashboard', to: '/admin', icon: LayoutDashboard },
    { label: 'Manajemen Pengguna', to: '/admin/users', icon: Users },
    { label: 'Kelas & Rombel', to: '/admin/classes', icon: School },
    { label: 'Mata Pelajaran', to: '/admin/subjects', icon: BookOpen },
    { label: 'Jadwal & Kalender', to: '/admin/schedule', icon: CalendarDays },
    { label: 'Materi & Silabus', to: '/admin/materials', icon: FileText },
    { label: 'Bank Tugas', to: '/admin/assignments', icon: ClipboardList },
    { label: 'Kuis & CBT', to: '/admin/quiz', icon: CircleHelp },
    { label: 'Monitoring Presensi', to: '/admin/attendance', icon: UserCheck },
    { label: 'Pengumuman', to: '/admin/announcements', icon: Megaphone },
    { label: 'Laporan', to: '/admin/reports', icon: FileBarChart },
    { label: 'Pengaturan', to: '/admin/settings', icon: Settings },
  ],
}
export const roleLabels = { student: 'Siswa', teacher: 'Guru', admin: 'Admin' }
