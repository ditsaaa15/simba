import { NavLink, useNavigate } from 'react-router-dom'
import { BookOpen, CalendarDays, CircleHelp, ClipboardList, FileCheck2, LayoutDashboard, Menu, Settings, UserCheck, X } from 'lucide-react'
import Logo from '../common/Logo.jsx'
import { useAuth } from '../../hooks/useAuth.js'

const items = [
  ['Dashboard', '/teacher', LayoutDashboard],
  ['Jadwal Mengajar', '/teacher/schedule', CalendarDays],
  ['Manajemen Modul', '/teacher/materials', BookOpen],
  ['Bank Tugas & Evaluasi', '/teacher/assignments', ClipboardList],
  ['Presensi KBM', '/teacher/attendance', UserCheck],
  ['Buku Nilai & Leger', '/teacher/grading', FileCheck2],
  ['Kuis Form CBT', '/teacher/quiz', CircleHelp],
]
const link = ({ isActive }) => `flex items-center gap-3 rounded-lg px-4 py-2.5 text-[15px] ${isActive ? 'bg-[#2f8f2a] font-bold text-white' : 'text-simba-ink hover:bg-simba-tint'}`

// Sidebar guru sesuai Figma: tanpa header atas; "Profil & Pengaturan" dan "Keluar" di bagian bawah.
export default function TeacherSidebar({ open, onClose }) {
  const { logout } = useAuth()
  const navigate = useNavigate()
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-72 transform flex-col overflow-y-auto bg-white px-4 py-5 transition-transform lg:static lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2" aria-label="LMS Simba">
            <Logo variant="mark" className="size-11" rounded="rounded-lg" />
            <div className="leading-tight"><b className="font-display text-2xl font-extrabold text-simba-dark">simba</b><p className="max-w-[150px] text-[8px] leading-tight text-simba-muted">Sistem Informasi Manajemen Belajar Aktif</p></div>
          </div>
          <button onClick={onClose} className="lg:hidden" aria-label="Tutup menu"><X className="size-5" /></button>
        </div>
        <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-wide text-simba-muted">Menu Utama</p>
        <nav className="flex-1 space-y-1.5">
          {items.map(([label, to, Icon]) => (
            <NavLink key={to} to={to} end={to === '/teacher'} onClick={onClose} className={link}><Icon className="size-5 shrink-0" />{label}</NavLink>
          ))}
        </nav>
        <div className="mt-6 space-y-1">
          <NavLink to="/teacher/profile" onClick={onClose} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-4 py-3 text-[15px] ${isActive ? 'bg-[#2f8f2a] font-bold text-white' : 'bg-simba-tint text-simba-ink'}`}><Settings className="size-5" />Profil & Pengaturan</NavLink>
          <button onClick={() => { logout(); navigate('/login') }} className="px-4 py-2.5 text-left text-[15px] text-simba-ink hover:text-red-600">Keluar</button>
        </div>
      </aside>
    </>
  )
}

export function TeacherMenuButton({ onClick }) {
  return <button onClick={onClick} className="fixed left-3 top-3 z-20 rounded-lg bg-white p-2 shadow lg:hidden" aria-label="Buka menu"><Menu className="size-5" /></button>
}
