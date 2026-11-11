import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/common/PageHeader'
import StatusBadge from '../../components/common/StatusBadge'
import LoadingState from '../../components/common/LoadingState'
import ErrorState from '../../components/common/ErrorState'
import EmptyState from '../../components/common/EmptyState'
import { useAsync } from '../../hooks/useAsync'
import { useAuth } from '../../contexts/AuthContext'
import { studentService } from '../../services'
import { formatDateTime } from '../../utils/format'

export default function StudentAssignmentsPage() {
  const { user } = useAuth()
  const load = useCallback(() => studentService.listAssignments(user.id), [user.id])
  const { data, loading, error, reload } = useAsync(load)
  return (
    <>
      <PageHeader title="Tugas" breadcrumbs={[{ label: 'Beranda', to: '/student/dashboard' }, { label: 'Tugas' }]} />
      {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={reload} /> : data.length === 0 ? <div className="card"><EmptyState title="Belum ada tugas" /></div> : (
        <ul className="space-y-3">
          {data.map((a) => (
            <li key={a.id}><Link to={`/student/assignments/${a.id}`} className="card flex flex-wrap items-center justify-between gap-2 p-4 hover:border-brand-500">
              <div><p className="font-medium">{a.title}</p><p className="text-sm text-slate-500">{a.className} · tenggat {formatDateTime(a.dueDate)}</p></div>
              <div className="flex gap-2">{a.submission?.late && <StatusBadge status="late" />}<StatusBadge status={a.state} /></div>
            </Link></li>
          ))}
        </ul>
      )}
    </>
  )
}
