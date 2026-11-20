import { useCallback, useState } from 'react'
import Modal from '../common/Modal'
import AsyncBoundary from '../common/AsyncBoundary'
import { useAsync } from '../../hooks/useAsync'
import { useToast } from '../../contexts/ToastContext'
import { classService, userService } from '../../services'

const MAX_SEKALI = 100 // batas backend per permintaan

// Kelola siswa pada satu rombel: tambah beberapa siswa aktif sekaligus, atau keluarkan siswa.
// Siswa yang ditambahkan otomatis mengikuti mapel rombel (lihat Kelola mapel).
export default function ClassMembersModal({ classItem, onClose, onChanged }) {
  const { notify } = useToast()
  const state = useAsync(useCallback(() => Promise.all([classService.members(classItem.id), userService.list()]), [classItem.id]))
  const [q, setQ] = useState('')
  const [picked, setPicked] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const locked = classItem.status === 'archived'

  const run = async (fn, okMessage) => {
    setBusy(true); setError('')
    try { await fn(); notify(okMessage, 'success'); setPicked([]); state.reload(); onChanged() }
    catch (e) { setError(e.message) }
    finally { setBusy(false) }
  }
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))

  return (
    <Modal open wide title={`Siswa rombel ${classItem.name}`} onClose={onClose} footer={<button type="button" className="btn-secondary" onClick={onClose}>Tutup</button>}>
      <p className="mb-3 text-slate-600">Siswa yang ditambahkan otomatis mengikuti semua mapel rombel ini. Hanya siswa dengan akun aktif yang dapat ditambahkan.</p>
      {locked && <p className="mb-3 rounded-md bg-amber-50 p-2 text-amber-800">Kelas diarsipkan; anggota tidak dapat diubah. Pulihkan kelas lebih dulu.</p>}
      {error && <p role="alert" className="mb-3 rounded-md bg-red-50 p-2 text-red-700">{error}</p>}
      <AsyncBoundary state={state}>
        {([members, users]) => {
          const memberIds = new Set(members.map((m) => m.id))
          const kata = q.trim().toLowerCase()
          const candidates = users
            .filter((u) => u.role === 'student' && u.status === 'active' && !memberIds.has(u.id))
            .filter((u) => !kata || u.name.toLowerCase().includes(kata) || String(u.nisn ?? '').includes(kata))
          return (
            <>
              <h3 className="mb-2 font-semibold text-slate-900">Anggota ({members.length})</h3>
              <ul className="mb-4 max-h-48 divide-y divide-slate-100 overflow-y-auto rounded-md border border-slate-200" aria-label="Anggota rombel">
                {members.length === 0 && <li className="p-3 text-slate-500">Belum ada siswa di rombel ini.</li>}
                {members.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-2 p-3">
                    <span><span className="font-semibold text-slate-900">{m.name}</span> <span className="text-slate-500">· {m.nisn || 'tanpa NISN'}</span></span>
                    <button type="button" className="text-red-600 hover:underline disabled:opacity-50" disabled={busy || locked} aria-label={`Keluarkan ${m.name}`}
                      onClick={() => run(() => classService.removeMember(classItem.id, m.id), 'Siswa dikeluarkan dari rombel.')}>Keluarkan</button>
                  </li>
                ))}
              </ul>

              <h3 className="mb-2 font-semibold text-slate-900">Tambah siswa</h3>
              <input className="input mb-2" type="search" placeholder="Cari nama atau NISN" aria-label="Cari siswa" value={q} onChange={(e) => setQ(e.target.value)} disabled={locked} />
              <ul className="mb-3 max-h-48 divide-y divide-slate-100 overflow-y-auto rounded-md border border-slate-200" aria-label="Siswa yang dapat ditambahkan">
                {candidates.length === 0 && <li className="p-3 text-slate-500">Tidak ada siswa aktif yang dapat ditambahkan.</li>}
                {candidates.map((u) => (
                  <li key={u.id}>
                    <label className="flex cursor-pointer items-center gap-3 p-3">
                      <input type="checkbox" checked={picked.includes(u.id)} onChange={() => toggle(u.id)} disabled={locked} />
                      <span>{u.name} <span className="text-slate-500">· {u.nisn || 'tanpa NISN'}</span></span>
                    </label>
                  </li>
                ))}
              </ul>
              {picked.length > MAX_SEKALI && <p className="mb-2 text-red-700">Maksimal {MAX_SEKALI} siswa sekali tambah.</p>}
              <button type="button" className="btn-primary" disabled={busy || locked || picked.length === 0 || picked.length > MAX_SEKALI}
                onClick={() => run(() => classService.addMembers(classItem.id, picked), `${picked.length} siswa ditambahkan ke rombel.`)}>
                {picked.length > 0 ? `Tambah ${picked.length} siswa` : 'Tambah siswa'}
              </button>
            </>
          )
        }}
      </AsyncBoundary>
    </Modal>
  )
}
