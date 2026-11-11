import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, FileText, ClipboardList } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'
import EmptyState from '../../components/common/EmptyState'
import AsyncBoundary from '../../components/common/AsyncBoundary'
import { useAsync } from '../../hooks/useAsync'
import { useAuth } from '../../contexts/AuthContext'
import { studentService } from '../../services'

export default function StudentSubjectsPage() {
  const { user } = useAuth()
  const state = useAsync(useCallback(() => studentService.listSubjects(user.id), [user.id]))
  return (
    <>
      <PageHeader title="Mata Pelajaran" description="Mapel yang Anda ikuti pada kelas aktif." breadcrumbs={[{ label: 'Beranda', to: '/student/dashboard' }, { label: 'Mata Pelajaran' }]} />
      <AsyncBoundary state={state}>
        {(list) => list.length === 0 ? <div className="card"><EmptyState title="Belum ada mata pelajaran" description="Anda belum terdaftar pada kelas aktif." /></div> : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((s) => (
              <li key={`${s.id}-${s.classId}`} className="card flex flex-col gap-3 p-5">
                <div className="flex items-start gap-3">
                  <span className="rounded-lg bg-brand-50 p-2.5 text-brand-600"><BookOpen size={20} /></span>
                  <div><h2 className="font-semibold text-slate-900">{s.name}</h2><p className="text-sm text-slate-500">{s.className} · {s.teacherName}</p></div>
                </div>
                <div className="flex flex-wrap gap-2 text-sm">
                  <Link to={`/student/materials?subject=${s.id}`} className="btn-secondary"><FileText size={16} /> {s.materialCount} materi</Link>
                  <Link to="/student/assignments" className="btn-secondary"><ClipboardList size={16} /> {s.openAssignments} tugas belum dikumpulkan</Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </AsyncBoundary>
    </>
  )
}
