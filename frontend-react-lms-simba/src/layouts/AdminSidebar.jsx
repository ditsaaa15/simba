import { NavLink } from 'react-router-dom'
import { X, LogOut, CircleCheck } from 'lucide-react'
import Logo from './Logo'
import { roleLabel } from '../../utils/format'

// Sidebar khusus admin (desain "Dapodik"): badge status di atas, semua menu satu daftar, kartu pengguna + tombol keluar di bawah.
// Peran lain tetap memakai Sidebar.jsx.
const link = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition ${isActive ? 'bg-brand-700 py-3 font-semibold text-white' : 'py-2.5 text-slate-700 hover:bg-brand-50'}`

export default function AdminSidebar({ items, basePath, open, onClose, onLogout, user }) {
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden" onClick={onClose} />}
      <aside className={`print:hidden fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-white px-4 py-5 transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between px-2 pb-4">
          <Logo />
          <button className="lg:hidden" onClick={onClose} aria-label="Tutup menu"><X size={20} /></button>
        </div>
        <div className="mb-3 flex items-center gap-2 rounded-lg bg-brand-200 px-3 py-2 text-xs font-medium text-brand-700">
          <CircleCheck size={14} /> Dapodik Terverifikasi<span className="ml-auto h-2 w-2 rounded-full bg-brand-700" aria-hidden="true" />
        </div>
        <nav aria-label="Menu utama" className="flex-1 space-y-1 overflow-y-auto">
          {items.map(({ label, path, icon: Icon }) => (
            <NavLink key={path} to={`${basePath}/${path}`} onClick={onClose} className={link}><Icon size={17} /> {label}</NavLink>
          ))}
        </nav>
        <div className="mt-3 flex items-center gap-3 rounded-xl bg-brand-50 p-3">
          <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white" aria-hidden="true">{user.name[0]}</span>
          <div className="min-w-0 flex-1 text-xs"><p className="truncate font-semibold text-slate-900">{user.name}</p><p className="text-slate-600">{roleLabel[user.role]}</p></div>
          <button onClick={onLogout} aria-label="Keluar" title="Keluar" className="rounded-lg p-2 text-slate-600 hover:bg-red-50 hover:text-red-700"><LogOut size={18} /></button>
        </div>
      </aside>
    </>
  )
}
