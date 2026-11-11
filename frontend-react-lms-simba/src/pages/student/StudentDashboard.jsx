import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList, BarChart3, CheckCircle2 } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'
import StatisticCard from '../../components/common/StatisticCard'
import LoadingState from '../../components/common/LoadingState'
import ErrorState from '../../components/common/ErrorState'
import StatusBadge from '../../components/common/StatusBadge'
import { useAsync } from '../../hooks/useAsync'
import { useAuth } from '../../contexts/AuthContext'
import { studentService, scheduleService, announcementService } from '../../services'
import { formatDateTime, formatDate } from '../../utils/format'

export default function StudentDashboard() {
  const { user } = useAuth()
  const load = useCallback(() => Promise.all([studentService.listAssignments(user.id), studentService.listGrades(user.id), scheduleService.forStudent(user.id), announcementService.forRole('student')]), [user.id])
  const { data, loading, error, reload } = useAsync(load)
  if (loading) return <LoadingState />
  if (error) return <ErrorState message={error} onRetry={reload} />
  const [assignments, grades, schedule, announcements] = data
  const todays = schedule.filter((x) => x.dayIndex === new Date().getDay())
  const todo = assignments.filter((a) => a.state === 'missing')
  const avg = grades.length ? Math.round(grades.reduce((s, g) => s + g.score, 0) / grades.length) : '-'
  return (
    <>
      <PageHeader title="Dashboard Siswa" description="Ringkasan aktivitas belajar Anda." breadcrumbs={[{ label: 'Beranda' }, { label: 'Dashboard' }]} />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatisticCard label="Tugas belum dikumpulkan" value={todo.length} icon={ClipboardList} />
        <StatisticCard label="Tugas sudah dinilai" value={grades.length} icon={CheckCircle2} />
        <StatisticCard label="Rata-rata nilai" value={avg} icon={BarChart3} />
      </div>
      <div className="card p-5">
        <h2 className="mb-3 font-semibold">Tugas aktif</h2>
        <ul className="divide-y divide-slate-100">
          {assignments.map((a) => (
            <li key={a.id} className="flex items-center justify-between py-3 text-sm">
              <div><p className="font-medium">{a.title}</p><p className="text-slate-500">Tenggat {formatDateTime(a.dueDate)}</p></div>
              <StatusBadge status={a.state} />
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="card p-5" aria-label="Jadwal hari ini">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Jadwal hari ini</h2><Link to="/student/schedule" className="text-sm text-brand-600 hover:underline">Lihat semua</Link></div>
          {todays.length === 0 ? <p className="text-sm text-slate-500">Tidak ada jadwal hari ini.</p> : (
            <ul className="space-y-2 text-sm">{todays.map((x) => <li key={x.id} className="flex justify-between gap-2"><span className="font-medium">{x.subjectName}</span><span className="text-slate-500">{x.time} · {x.room}</span></li>)}</ul>
          )}
        </section>
        <section className="card p-5" aria-label="Pengumuman terbaru">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Pengumuman terbaru</h2><Link to="/student/announcements" className="text-sm text-brand-600 hover:underline">Lihat semua</Link></div>
          {announcements.length === 0 ? <p className="text-sm text-slate-500">Belum ada pengumuman.</p> : (
            <ul className="space-y-2 text-sm">{announcements.slice(0, 3).map((x) => <li key={x.id}><p className="font-medium">{x.title}</p><p className="text-xs text-slate-500">{formatDate(x.createdAt)}</p></li>)}</ul>
          )}
        </section>
      </div>
    </>
  )
}
