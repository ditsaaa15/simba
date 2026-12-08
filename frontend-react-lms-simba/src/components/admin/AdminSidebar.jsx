import { NavLink, useNavigate } from 'react-router-dom'
import { Building2, BookOpenCheck, CalendarDays, LayoutDashboard, LogOut, Settings, Users, X } from 'lucide-react'
import Logo from '../common/Logo.jsx'
import { useAuth } from '../../hooks/useAuth.js'

const items = [
  ['Dashboard Admin', '/admin', LayoutDashboard],
  ['Manajemen Pengguna', '/admin/users', Users],
  ['Kelas & Rombel', '/admin/classes', Building2],
  ['Mata Pelajaran & Kurikulum', '/admin/subjects', BookOpenCheck],
  ['Jadwal & Kalender KBM', '/admin/schedule', CalendarDays],
  ['Pengaturan Sistem & Backup', '/admin/settings', Settings],
]

export default function AdminSidebar({ open, onClose }) {
  const { logout } = useAuth()
  const navigate = useNavigate()
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-72 transform flex-col overflow-y-auto border-r border-simba-line bg-white px-4 py-5 transition-transform lg:static lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Logo variant="mark" className="size-11" rounded="rounded-lg" />
            <div className="leading-tight"><b className="font-display text-2xl font-extrabold text-simba-dark">simba</b><p className="max-w-[150px] text-[8px] leading-tight text-simba-muted">Sistem Informasi Manajemen Belajar Aktif</p></div>
          </div>
          <button onClick={onClose} className="lg:hidden" aria-label="Tutup menu"><X className="size-5" /></button>
        </div>
        <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-wide text-simba-muted">Menu Navigasi</p>
        <nav className="flex-1 space-y-2">
          {items.map(([label, to, Icon]) => (
            <NavLink key={to} to={to} end={to === '/admin'} onClick={onClose}
              className={({ isActive }) => `flex items-center gap-3 rounded-lg px-4 py-3 text-[15px] font-medium leading-snug ${isActive ? 'bg-[#3d9a2e] font-bold text-white' : 'text-simba-ink hover:bg-simba-tint'}`}>
              <Icon className="size-5 shrink-0" />{label}
            </NavLink>
          ))}
        </nav>
        <button onClick={() => { logout(); navigate('/login') }} className="mt-6 flex items-center gap-3 rounded-lg bg-simba-tint px-4 py-3 text-[15px] font-medium text-red-600 hover:bg-red-50"><LogOut className="size-5" />Keluar Aplikasi</button>
      </aside>
    </>
  )
}
