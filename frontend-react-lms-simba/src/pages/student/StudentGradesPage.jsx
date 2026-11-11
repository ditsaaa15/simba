import { useCallback } from 'react'
import PageHeader from '../../components/common/PageHeader'
import LoadingState from '../../components/common/LoadingState'
import ErrorState from '../../components/common/ErrorState'
import EmptyState from '../../components/common/EmptyState'
import DataTable from '../../components/tables/DataTable'
import { useAsync } from '../../hooks/useAsync'
import { useAuth } from '../../contexts/AuthContext'
import { studentService } from '../../services'

const cols = [{ key: 'assignmentTitle', header: 'Tugas' }, { key: 'className', header: 'Kelas' }, { key: 'score', header: 'Nilai' }, { key: 'feedback', header: 'Feedback' }]
const keys = ['assignmentTitle']

export default function StudentGradesPage() {
  const { user } = useAuth()
  const load = useCallback(() => studentService.listGrades(user.id), [user.id])
  const { data, loading, error, reload } = useAsync(load)
  return (
    <>
      <PageHeader title="Nilai" breadcrumbs={[{ label: 'Beranda', to: '/student/dashboard' }, { label: 'Nilai' }]} />
      {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={reload} /> : data.length === 0 ? <div className="card"><EmptyState title="Belum ada nilai" /></div> : <DataTable columns={cols} rows={data} searchKeys={keys} searchPlaceholder="Cari tugas" />}
    </>
  )
}
