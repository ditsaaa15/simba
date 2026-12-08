import { Bell, Menu, Search, UserRound } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.js'

const peran = { admin: 'Super Admin / Kepala TU' }

export default function AdminHeader({ onMenu, query, onQuery, placeholder = 'Cari pengguna, kelas, atau mapel...' }) {
  const { user } = useAuth()
  const controlled = typeof onQuery === 'function'
  return (
    <header className="flex items-center gap-4 px-4 py-4 lg:px-8">
      <button onClick={onMenu} className="lg:hidden" aria-label="Buka menu"><Menu className="size-6" /></button>
      <label className="flex h-12 flex-1 items-center gap-3 rounded-xl bg-white px-4 text-simba-muted">
        <Search className="size-5" />
        <input aria-label="Cari" placeholder={placeholder} {...(controlled ? { value: query, onChange: (e) => onQuery(e.target.value) } : {})} className="w-full bg-transparent text-sm text-simba-ink outline-none placeholder:text-simba-muted/70" />
      </label>
      <span className="relative text-simba-ink" aria-label="Notifikasi"><Bell className="size-6" /><i className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-red-500" /></span>
      <div className="flex items-center gap-3">
        <div className="hidden text-right leading-tight sm:block"><p className="text-sm font-bold">{user?.name}</p><p className="text-xs text-simba-muted">{peran[user?.role] ?? user?.role}</p></div>
        <span className="grid size-10 place-items-center rounded-full bg-simba-dark text-white"><UserRound className="size-5" /></span>
      </div>
    </header>
  )
}
