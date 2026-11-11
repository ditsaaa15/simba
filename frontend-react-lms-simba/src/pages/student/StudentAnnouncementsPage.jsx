import { useCallback } from 'react'
import PageHeader from '../../components/common/PageHeader'
import EmptyState from '../../components/common/EmptyState'
import AsyncBoundary from '../../components/common/AsyncBoundary'
import { useAsync } from '../../hooks/useAsync'
import { announcementService } from '../../services'
import { formatDate } from '../../utils/format'

export default function StudentAnnouncementsPage() {
  const state = useAsync(useCallback(() => announcementService.forRole('student'), []))
  return (
    <>
      <PageHeader title="Pengumuman" description="Informasi terbaru dari sekolah." breadcrumbs={[{ label: 'Beranda', to: '/student/dashboard' }, { label: 'Pengumuman' }]} />
      <AsyncBoundary state={state}>
        {(list) => list.length === 0 ? <div className="card"><EmptyState title="Belum ada pengumuman" /></div> : (
          <ul className="space-y-3">
            {list.map((a) => (
              <li key={a.id} className="card">
                <details className="group p-4">
                  <summary className="flex cursor-pointer list-none flex-wrap items-start justify-between gap-2">
                    <span><span className="block font-medium text-slate-900">{a.title}</span><span className="text-xs text-slate-500">{a.category} · {a.author} · {formatDate(a.createdAt)}</span></span>
                    <span className="text-xs text-brand-600 group-open:hidden">Baca</span>
                  </summary>
                  <p className="mt-3 whitespace-pre-line text-sm text-slate-700">{a.body}</p>
                </details>
              </li>
            ))}
          </ul>
        )}
      </AsyncBoundary>
    </>
  )
}
