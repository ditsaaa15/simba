import { useCallback, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'
import StatusBadge from '../../components/common/StatusBadge'
import LoadingState from '../../components/common/LoadingState'
import ErrorState from '../../components/common/ErrorState'
import AttachmentPicker from '../../components/forms/AttachmentPicker'
import { useAsync } from '../../hooks/useAsync'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import { studentService } from '../../services'
import DownloadButton from '../../components/common/DownloadButton'
import { formatDateTime } from '../../utils/format'

export default function StudentAssignmentDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { notify } = useToast()
  const load = useCallback(() => studentService.getAssignment(user.id, id), [user.id, id])
  const { data: a, loading, error, reload } = useAsync(load)
  const [answer, setAnswer] = useState('')
  const [files, setFiles] = useState([])
  const [saving, setSaving] = useState(false)
  if (loading) return <LoadingState />
  if (error) return <ErrorState message={error} onRetry={reload} />
  if (!a) return <ErrorState message="Tugas tidak tersedia." />
  const s = a.submission

  const submit = async (e) => {
    e.preventDefault(); setSaving(true)
    try { await studentService.submit(user.id, a.id, { answer, attachments: files }); notify('Tugas dikirim (data simulasi).', 'success'); reload() }
    catch (err) { notify(err.message, 'error') } finally { setSaving(false) }
  }
  return (
    <>
      <PageHeader title={a.title} description={`${a.className} · tenggat ${formatDateTime(a.dueDate)}`} breadcrumbs={[{ label: 'Beranda', to: '/student/dashboard' }, { label: 'Tugas', to: '/student/assignments' }, { label: a.title }]} />
      <div className="card max-w-3xl space-y-4 p-5 text-sm">
        <div><h2 className="mb-1 font-semibold">Instruksi</h2><p className="whitespace-pre-wrap">{a.instructions}</p>{a.attachments?.map((x) => <span key={x.name} className="mt-2 flex items-center gap-2">{x.name}<DownloadButton attachment={x} /></span>)}</div>
        {s ? (
          <div className="space-y-2">
            <div className="flex gap-2"><StatusBadge status={a.state} />{s.late && <StatusBadge status="late" />}</div>
            <p className="text-slate-500">Dikumpulkan {formatDateTime(s.submittedAt)}</p>
            <p className="whitespace-pre-wrap rounded-lg bg-slate-50 p-3">{s.answer || '(tanpa teks)'}</p>
            {s.attachments?.map((x) => <span key={x.name} className="flex items-center gap-2">{x.name}<DownloadButton attachment={x} /></span>)}
            {s.status === 'graded' && <p className="rounded-lg bg-emerald-50 p-3">Nilai: <b>{s.score}</b>{s.feedback && <> · Feedback: {s.feedback}</>}</p>}
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <label htmlFor="answer" className="font-semibold">Jawaban</label>
            <textarea id="answer" rows={6} className="input" value={answer} onChange={(e) => setAnswer(e.target.value)} />
            <AttachmentPicker value={files} onChange={setFiles} />
            <button className="btn-primary" disabled={saving}>{saving && <Loader2 size={16} className="animate-spin" />} Kumpulkan tugas</button>
          </form>
        )}
      </div>
    </>
  )
}
