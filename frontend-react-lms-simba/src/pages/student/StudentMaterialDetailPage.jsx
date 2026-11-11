import { useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { FileText } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'
import ErrorState from '../../components/common/ErrorState'
import AsyncBoundary from '../../components/common/AsyncBoundary'
import { formatSize } from '../../components/forms/AttachmentPicker'
import { useAsync } from '../../hooks/useAsync'
import { useAuth } from '../../contexts/AuthContext'
import { materialService, serviceMode } from '../../services'
import DownloadButton from '../../components/common/DownloadButton'
import { formatDate } from '../../utils/format'

export default function StudentMaterialDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const state = useAsync(useCallback(() => materialService.getForStudent(user.id, id), [user.id, id]))
  return (
    <AsyncBoundary state={state}>
      {(m) => !m ? <ErrorState message="Materi tidak tersedia untuk Anda." /> : (
        <>
          <PageHeader title={m.title} description={`${m.subjectName} · diperbarui ${formatDate(m.updatedAt)}`} breadcrumbs={[{ label: 'Beranda', to: '/student/dashboard' }, { label: 'Materi', to: '/student/materials' }, { label: m.title }]} />
          <div className="grid gap-6 lg:grid-cols-3">
            <article className="card p-5 lg:col-span-2">
              {m.description && <p className="mb-3 text-slate-600">{m.description}</p>}
              {m.content ? <div className="whitespace-pre-line leading-relaxed text-slate-800">{m.content}</div> : <p className="text-sm text-slate-500">Materi ini berupa berkas lampiran.</p>}
            </article>
            <aside className="card h-fit p-5">
              <h2 className="mb-3 font-semibold">Lampiran</h2>
              {m.attachments.length === 0 ? <p className="text-sm text-slate-500">Tidak ada lampiran.</p> : (
                <ul className="space-y-2 text-sm">
                  {m.attachments.map((a) => <li key={a.name} className="flex items-center gap-2 text-slate-700"><FileText size={16} className="shrink-0 text-brand-600" /><span className="min-w-0 flex-1 truncate">{a.name}</span><span className="text-xs text-slate-500">{formatSize(a.size)}</span><DownloadButton attachment={a} /></li>)}
                </ul>
              )}
              {serviceMode.mock && m.attachments.length > 0 && <p className="mt-3 text-xs text-slate-500">Simulasi: berkas belum bisa diunduh sampai backend terhubung.</p>}
            </aside>
          </div>
        </>
      )}
    </AsyncBoundary>
  )
}
