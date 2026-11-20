import { useCallback, useState } from 'react'
import Modal from '../common/Modal'
import AsyncBoundary from '../common/AsyncBoundary'
import { Pill } from './AdminStat'
import { useAsync } from '../../hooks/useAsync'
import { useToast } from '../../contexts/ToastContext'
import { classService, subjectService } from '../../services'

// Kelola mapel pada satu rombel: siswa rombel dan guru pengampu mapel otomatis mengikuti mapel yang ditambahkan.
// Guru pengampu ditentukan oleh mapel itu sendiri (ubah di halaman Mata Pelajaran).
export default function ClassSubjectsModal({ classItem, onClose, onChanged }) {
  const { notify } = useToast()
  const state = useAsync(useCallback(() => Promise.all([classService.subjects(classItem.id), subjectService.list()]), [classItem.id]))
  const [pick, setPick] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const run = async (fn, okMessage) => {
    setBusy(true); setError('')
    try { await fn(); notify(okMessage, 'success'); setPick(''); state.reload(); onChanged() }
    catch (e) { setError(e.message) }
    finally { setBusy(false) }
  }

  return (
    <Modal open wide title={`Mapel rombel ${classItem.name}`} onClose={onClose} footer={<button type="button" className="btn-secondary" onClick={onClose}>Tutup</button>}>
      <p className="mb-3 text-slate-600">Siswa di rombel ini dan guru pengampu mapel otomatis mengikuti mapel yang ditambahkan. Ganti guru pengampu lewat halaman Mata Pelajaran.</p>
      {error && <p role="alert" className="mb-3 rounded-md bg-red-50 p-2 text-red-700">{error}</p>}
      <AsyncBoundary state={state}>
        {([rows, allSubjects]) => {
          const free = allSubjects.filter((s) => s.status === 'active' && !rows.some((r) => r.subjectId === s.id))
          return (
            <>
              <ul className="mb-4 divide-y divide-slate-100 rounded-md border border-slate-200" aria-label="Mapel pada rombel">
                {rows.length === 0 && <li className="p-3 text-slate-500">Belum ada mapel pada rombel ini.</li>}
                {rows.map((r) => (
                  <li key={r.subjectId} className="flex flex-wrap items-center justify-between gap-2 p-3">
                    <span><span className="font-semibold text-slate-900">{r.name}</span> <span className="text-slate-500">· Guru: {r.teacherName}</span></span>
                    <span className="flex items-center gap-3"><Pill tone="gray">{r.studentCount} siswa</Pill>
                      {r.removable === false
                        ? <span className="text-xs text-slate-500">Dari jadwal (hapus jadwalnya untuk melepas)</span>
                        : <button type="button" className="text-red-600 hover:underline disabled:opacity-50" disabled={busy} aria-label={`Lepas ${r.name}`}
                          onClick={() => run(() => classService.removeSubject(classItem.id, r.subjectId), 'Mapel dilepas dari rombel.')}>Lepas</button>}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-end gap-2">
                <label className="flex-1 text-sm font-medium text-slate-700">Tambah mapel
                  <select className="input mt-1" aria-label="Pilih mapel" value={pick} onChange={(e) => setPick(e.target.value)}>
                    <option value="">Pilih mapel…</option>
                    {free.map((s) => <option key={s.id} value={s.id}>{s.name} — {s.teacherName}</option>)}
                  </select>
                </label>
                <button type="button" className="btn-primary" disabled={busy || !pick} onClick={() => run(() => classService.addSubject(classItem.id, pick), 'Mapel ditambahkan ke rombel.')}>Tambah mapel</button>
              </div>
            </>
          )
        }}
      </AsyncBoundary>
    </Modal>
  )
}
