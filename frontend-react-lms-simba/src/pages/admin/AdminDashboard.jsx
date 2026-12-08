import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Building2, CalendarClock, ChevronRight, ExternalLink, Megaphone, School, UserPlus, UsersRound } from 'lucide-react'
import LoadingState from '../../components/common/LoadingState'
import ErrorState from '../../components/common/ErrorState'
import EmptyState from '../../components/common/EmptyState'
import Modal from '../../components/common/Modal'
import { useAsync } from '../../hooks/useAsync'
import { userService, classService, announcementService, scheduleService } from '../../services'
import { roleLabel, formatDate } from '../../utils/format'

const todayIndex = () => new Date().getDay() || 7 // 1=Senin … 7=Minggu (sama dengan jadwal)
const TABS = [['all', 'Semua'], ['teacher', 'Guru'], ['student', 'Siswa']]
const Card = ({ children, className = '' }) => <section className={`rounded-[20px] bg-white p-6 shadow-[0_1px_2px_rgba(25,29,23,0.04)] ${className}`}>{children}</section>
const Chip = ({ children }) => <span className="inline-flex rounded-md bg-simba-line px-2 py-0.5 text-[11px] font-bold text-simba-dark">{children}</span>
const Icon = ({ children }) => <span className="grid size-12 place-items-center rounded-xl bg-simba-line text-simba-dark">{children}</span>
const level = (name = '') => (name.match(/^(XII|XI|X)\b/i)?.[1] ?? name.slice(0, 2)).toUpperCase()

function Stats({ users, classes, sessions }) {
  const by = (r) => users.filter((u) => u.role === r && u.status === 'active').length
  const active = users.filter((u) => u.status === 'active').length
  const Stat = ({ icon, label, value, unit, foot }) => (
    <Card className="space-y-5"><Icon>{icon}</Icon>
      <div><p className="text-xs font-semibold uppercase tracking-wide text-simba-muted">{label}</p>
        <p className="mt-1 font-display text-4xl font-extrabold">{value} <span className="text-base font-medium text-simba-muted">{unit}</span></p></div>
      <p className="flex flex-wrap items-center gap-x-3 text-xs text-simba-muted">{foot}</p></Card>
  )
  return (
    <div className="grid gap-5 md:grid-cols-3">
      <Stat icon={<UsersRound size={22} />} label="Total pengguna aktif" value={active} unit="Akun" foot={<><span>{by('student')} Siswa</span><span>• {by('teacher')} Guru</span><span>• {by('admin')} Admin</span></>} />
      <Stat icon={<Building2 size={22} />} label="Rombongan belajar" value={classes.length} unit="Kelas" foot={<><i className="size-2 rounded-full bg-simba-tab" />Terdaftar di sistem</>} />
      <Stat icon={<CalendarClock size={22} />} label="Sesi KBM hari ini" value={sessions.length} unit="Sesi" foot="Dari jadwal pelajaran mingguan" />
    </div>
  )
}

function Sessions({ sessions }) {
  return (
    <Card>
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 font-display text-2xl font-extrabold"><i className="size-2.5 rounded-full bg-simba-tab" />Aktivitas KBM & Sesi Berjalan</h2>
        <Link to="/admin/schedule" className="text-sm font-medium hover:underline">Jadwal Lengkap</Link>
      </div>
      {sessions.length === 0 ? <EmptyState title="Tidak ada sesi KBM hari ini" /> : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead><tr className="bg-simba-tint text-xs font-bold uppercase tracking-wide text-simba-muted"><th className="px-4 py-3">Kelas & Mapel</th><th className="px-4 py-3">Guru Pengampu</th><th className="px-4 py-3">Waktu</th><th className="px-4 py-3">Aksi</th></tr></thead>
            <tbody>{sessions.map((s, i) => (
              <tr key={s.id} className={i % 2 ? 'bg-simba-bg/60' : ''}>
                <td className="px-4 py-4"><div className="flex items-center gap-3"><span className="grid size-8 place-items-center rounded-md bg-simba-line text-xs font-bold text-simba-dark">{level(s.className)}</span><div><p className="font-semibold">{s.className}</p><p className="text-xs text-simba-muted">{s.subjectName}</p></div></div></td>
                <td className="px-4 py-4 font-medium">{s.teacherName}</td>
                <td className="px-4 py-4"><span className="rounded-md bg-simba-tint px-2.5 py-1.5 text-xs font-semibold">{s.endTime ? `${s.time} - ${s.endTime}` : s.time}</span></td>
                <td className="px-4 py-4"><Link to="/admin/attendance" className="inline-flex items-center gap-1 text-sm font-semibold text-simba-tab hover:underline">Live Monitor <ExternalLink size={14} /></Link></td>
              </tr>))}</tbody>
          </table>
        </div>
      )}
    </Card>
  )
}

function QuickUsers({ users, onDetail }) {
  const [tab, setTab] = useState('all')
  const rows = useMemo(() => [...users].sort((a, b) => b.id - a.id).filter((u) => tab === 'all' || u.role === tab).slice(0, 5), [users, tab])
  return (
    <Card>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div><h2 className="font-display text-2xl font-extrabold">Manajemen Pengguna Cepat</h2><p className="text-xs text-simba-muted">Akun terbaru yang dibuat di sistem</p></div>
        <div className="flex rounded-lg border border-simba-line bg-white p-1" role="tablist">{TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`rounded-md px-4 py-1.5 text-sm font-medium ${tab === k ? 'bg-simba-bg font-bold' : 'text-simba-muted'}`}>{l}</button>)}</div>
      </div>
      {rows.length === 0 ? <EmptyState title="Pengguna tidak ditemukan" /> : (
        <ul className="space-y-2">{rows.map((u, i) => (
          <li key={u.id} className={`flex flex-wrap items-center gap-3 rounded-xl px-4 py-3 ${i % 2 ? 'bg-simba-bg/70' : 'bg-simba-tint'}`}>
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-simba-line text-sm font-bold text-simba-dark">{(u.name[0] ?? '?').toUpperCase()}</span>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{u.name} <Chip>{roleLabel[u.role]}</Chip></p><p className="truncate text-xs text-simba-muted">{u.email || '-'}</p></div>
            <button className="rounded-md bg-simba-line/60 px-4 py-1.5 text-xs font-semibold hover:bg-simba-line" onClick={() => onDetail(u)}>Detail</button>
          </li>))}</ul>
      )}
    </Card>
  )
}

function Broadcast({ item }) {
  return (
    <Card>
      <div className="mb-4 flex items-center justify-between gap-3"><h2 className="flex items-center gap-2 text-lg font-bold"><Megaphone size={20} className="text-simba-tab" />Pemberitahuan Sistem & Siaran Sekolah</h2><Link to="/admin/announcements" className="text-sm font-semibold text-simba-tab hover:underline">Kelola</Link></div>
      {!item ? <EmptyState title="Belum ada pengumuman" /> : (
        <article className="rounded-2xl bg-simba-tint p-6">
          <div className="mb-2 flex flex-wrap justify-between gap-2 text-xs text-simba-muted"><span className="font-bold uppercase tracking-wide text-simba-tab">Pengumuman {item.category}</span><span>Dipublikasi: {formatDate(item.createdAt)}</span></div>
          <h3 className="font-display text-lg font-extrabold">{item.title}</h3>
          <p className="mt-2 line-clamp-3 max-w-3xl text-sm text-simba-muted">{item.body}</p>
        </article>
      )}
    </Card>
  )
}

const actions = [
  { to: '/admin/users', icon: UserPlus, title: 'Tambah Pengguna', desc: 'Buat akun siswa, guru, admin' },
  { to: '/admin/classes', icon: School, title: 'Kelola Kelas', desc: 'Buat kelas dan atur anggota' },
  { to: '/admin/subjects', icon: BookOpen, title: 'Kelola Mata Pelajaran', desc: 'Atur mapel dan guru pengampu' },
  { to: '/admin/announcements', icon: Megaphone, title: 'Buat pengumuman', desc: 'Siarkan informasi ke seluruh sekolah' },
]

export default function AdminDashboard() {
  const [selected, setSelected] = useState(null)
  const load = useCallback(() => Promise.all([userService.list(), classService.list(), announcementService.list(), scheduleService.list()]), [])
  const { data, loading, error, reload } = useAsync(load)
  if (loading) return <LoadingState />
  if (error) return <ErrorState message={error} onRetry={reload} />
  const [users, classes, announcements, schedules] = data
  const sessions = schedules.filter((s) => s.dayIndex === todayIndex())
  return (
    <div className="space-y-6">
      <div>
        <p className="mb-1 text-sm">SIMBA Admin › <span className="font-semibold text-simba-tab">Master Control</span></p>
        <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Kontrol Administrator</h1>
      </div>
      <Stats users={users} classes={classes} sessions={sessions} />
      <Sessions sessions={sessions} />
      <QuickUsers users={users} onDetail={setSelected} />
      <Broadcast item={announcements[0]} />
      <Card>
        <h2 className="mb-4 text-lg font-bold">Tindakan Cepat (Admin Tools)</h2>
        <ul className="space-y-3">{actions.map(({ to, icon: I, title, desc }) => (
          <li key={to}><Link to={to} className="flex items-center gap-4 rounded-xl bg-simba-tint p-4 hover:bg-simba-line/60"><span className="grid size-10 place-items-center rounded-lg bg-simba-line text-simba-dark"><I size={18} /></span><span className="flex-1"><b className="block text-sm">{title}</b><span className="text-xs text-simba-muted">{desc}</span></span><ChevronRight size={18} className="text-simba-muted" /></Link></li>))}</ul>
      </Card>
      <Modal open={!!selected} title="Detail pengguna" onClose={() => setSelected(null)} footer={<button className="btn-secondary" onClick={() => setSelected(null)}>Tutup</button>}>
        {selected && <dl className="space-y-1"><dt className="text-slate-500">Nama</dt><dd className="font-medium">{selected.name}</dd><dt className="text-slate-500">Email</dt><dd>{selected.email || '-'}</dd><dt className="text-slate-500">Peran</dt><dd>{roleLabel[selected.role]}</dd></dl>}
      </Modal>
    </div>
  )
}
