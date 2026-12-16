import { useCallback, useEffect, useMemo, useState } from 'react'
import { Plus, School, CircleCheck, Archive, GraduationCap, Search, UserRound, ChevronRight } from 'lucide-react'
import AdminHead from '../../components/admin/AdminHead'
import AdminStat, { StatGrid } from '../../components/admin/AdminStat'
import StatusBadge from '../../components/common/StatusBadge'
import AsyncBoundary from '../../components/common/AsyncBoundary'
import FormModal from '../../components/forms/FormModal'
import ClassMembersModal from '../../components/admin/ClassMembersModal'
import { useAsync } from '../../hooks/useAsync'
import { useToast } from '../../contexts/ToastContext'
import { classService, userService, serviceMode } from '../../services'

const level = (n = '') => n.match(/^(XII|XI|X)\b/i)?.[1]?.toUpperCase() ?? 'Lain'
const LEVELS = ['Semua', 'X', 'XI', 'XII']
const Chip = ({ children }) => <span className="inline-flex rounded-md bg-simba-line px-2 py-0.5 text-[11px] font-bold text-simba-dark">{children}</span>
const PAGE = 8

function Members({ cls, users, version, onManage }) {
  const [ids, setIds] = useState(null)
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  useEffect(() => {
    let alive = true
    setIds(null); setQ(''); setPage(1)
    classService.get(cls.id).then((c) => alive && setIds(c?.studentIds ?? [])).catch(() => alive && setIds([]))
    return () => { alive = false }
  }, [cls.id, version])
  const byId = useMemo(() => new Map(users.map((u) => [u.id, u])), [users])
  const rows = useMemo(() => (ids ?? []).map((i) => byId.get(i)).filter(Boolean).filter((u) => !q.trim() || `${u.name} ${u.nisn ?? ''} ${u.username}`.toLowerCase().includes(q.trim().toLowerCase())), [ids, byId, q])
  const pages = Math.max(1, Math.ceil(rows.length / PAGE))
  const cur = Math.min(page, pages)
  const shown = rows.slice((cur - 1) * PAGE, cur * PAGE)
  return (
    <section className="rounded-[20px] bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h2 className="font-display text-2xl font-extrabold">Daftar Anggota Rombel: {cls.name}</h2><p className="mt-1 text-xs text-simba-muted">{cls.subjects?.length ? cls.subjects.join(' • ') : 'Belum ada mata pelajaran'}</p></div>
        <div className="flex items-center gap-2"><span className="rounded-full bg-simba-line px-3 py-1 text-xs font-bold text-simba-dark">{ids ? ids.length : cls.size ?? 0} Siswa</span><button type="button" onClick={onManage} className="rounded-lg bg-simba-dark px-3 py-1.5 text-xs font-bold text-white hover:opacity-90">Kelola Siswa</button></div>
      </div>
      <div className="mt-5 flex items-center gap-3 rounded-xl bg-simba-tint p-4"><span className="grid size-10 place-items-center rounded-lg bg-white text-simba-dark"><UserRound size={18} /></span><div><p className="text-xs text-simba-muted">Wali Kelas Terdaftar</p><p className="text-sm font-bold">{cls.homeroom}</p></div></div>
      <label className="mt-5 flex items-center gap-2 bg-simba-tint px-3 py-2.5 text-sm text-simba-muted"><Search size={16} /><input aria-label="Cari siswa" value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} placeholder="Cari nama siswa atau NISN" className="w-full bg-transparent outline-none" /></label>
      {ids === null ? <p className="py-8 text-center text-sm text-simba-muted">Memuat anggota…</p> : rows.length === 0 ? <p className="py-8 text-center text-sm text-simba-muted">Belum ada anggota di rombel ini.</p> : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-simba-tint text-xs font-bold uppercase tracking-wide text-simba-muted"><tr><th className="px-3 py-3">NISN / Identitas</th><th className="px-3 py-3">Nama Lengkap Siswa</th><th className="px-3 py-3">Username</th><th className="px-3 py-3">Status</th></tr></thead>
            <tbody className="divide-y divide-simba-line/60">{shown.map((u) => (
              <tr key={u.id}><td className="px-3 py-3 font-mono text-xs">{u.nisn ?? '-'}</td><td className="px-3 py-3 font-semibold">{u.name}</td><td className="px-3 py-3 text-simba-muted">{u.username}</td><td className="px-3 py-3"><StatusBadge status={u.status} /></td></tr>))}</tbody>
          </table>
        </div>
      )}
      <div className="mt-4 flex items-center justify-between text-xs text-simba-muted">
        <span>{rows.length ? `Menampilkan ${(cur - 1) * PAGE + 1}-${(cur - 1) * PAGE + shown.length} dari ${rows.length} siswa terdaftar` : ''}</span>
        <div className="flex gap-1">{Array.from({ length: pages }, (_, i) => i + 1).slice(0, 7).map((n) => <button key={n} onClick={() => setPage(n)} className={`grid size-8 place-items-center rounded-md text-sm font-semibold ${n === cur ? 'bg-simba-tab text-white' : 'bg-simba-tint'}`}>{n}</button>)}</div>
      </div>
    </section>
  )
}

export default function AdminClassesPage() {
  const { notify } = useToast()
  const state = useAsync(useCallback(() => Promise.all([classService.list(), userService.list()]), []))
  const [form, setForm] = useState(null)
  const [manage, setManage] = useState(false)
  const [version, setVersion] = useState(0)
  const [sel, setSel] = useState(null)
  const [tab, setTab] = useState('Semua')
  const [q, setQ] = useState('')

  const save = async (v) => {
    if (form === 'new') await classService.create(v); else await classService.update(form.id, v)
    notify(form === 'new' ? 'Kelas ditambahkan.' : 'Kelas diperbarui.', 'success')
    setForm(null); state.reload()
  }
  const archive = async (c) => {
    try { await classService.setStatus(c.id, c.status === 'archived' ? 'active' : 'archived'); notify(c.status === 'archived' ? 'Kelas dipulihkan.' : 'Kelas diarsipkan.', 'success'); state.reload() }
    catch (e) { notify(e.message, 'error') }
  }

  return (
    <>
      <AdminHead group="Manajemen Rombel & Kelas" title="Kelas & Rombel" description="Romongan belajar, wali kelas, dan mata pelajaran yang diajarkan."
        actions={<button className="btn-primary rounded-lg" onClick={() => setForm('new')}><Plus size={16} /> Buat Rombel Baru</button>} />
      <AsyncBoundary state={state}>
        {([classes, users]) => {
          const teachers = users.filter((u) => u.role === 'teacher').map((u) => ({ value: u.id, label: u.name }))
          const fields = [
            { name: 'name', label: 'Nama kelas', required: true },
            { name: 'homeroomId', label: 'Wali kelas', type: 'select', options: teachers, required: true },
            ...(serviceMode.mock ? [{ name: 'size', label: 'Jumlah siswa', type: 'number', required: true }] : []),
          ]
          const active = classes.filter((c) => c.status === 'active')
          const dist = LEVELS.slice(1).map((l) => `${l}: ${classes.filter((c) => level(c.name) === l).length}`).join(' | ')
          const list = classes.filter((c) => (tab === 'Semua' || level(c.name) === tab) && (!q.trim() || `${c.name} ${c.homeroom}`.toLowerCase().includes(q.trim().toLowerCase())))
          const current = classes.find((c) => c.id === sel) ?? list[0] ?? classes[0]
          return (
            <>
              <StatGrid>
                <AdminStat label="Total rombel aktif" value={active.length} icon={School} foot={`Distribusi tingkat — ${dist}`} />
                <AdminStat label="Rombel aktif" value={active.length} unit="kelas" icon={CircleCheck} foot="Dipakai pada tahun ajaran berjalan" />
                <AdminStat label="Diarsipkan" value={classes.length - active.length} unit="kelas" icon={Archive} tone="gray" foot="Tidak muncul di pilihan jadwal" />
                <AdminStat label="Siswa terdaftar" value={active.reduce((s, c) => s + (c.size ?? c.enrolled ?? 0), 0)} unit="siswa" icon={GraduationCap} foot="Jumlah pada rombel aktif" />
              </StatGrid>
              <div className="grid gap-5 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <section className="self-start rounded-[20px] bg-white p-5">
                  <div className="mb-4 flex items-center justify-between"><h2 className="font-display text-xl font-extrabold">Daftar Rombongan Belajar</h2><span className="rounded-full bg-simba-line px-3 py-1 text-xs font-semibold">{classes.length} Rombel</span></div>
                  <div className="mb-3 flex rounded-lg bg-simba-tint p-1 text-sm" role="tablist">{LEVELS.map((l) => <button key={l} role="tab" aria-selected={tab === l} onClick={() => setTab(l)} className={`flex-1 rounded-md px-3 py-1.5 font-medium ${tab === l ? 'bg-white font-bold' : 'text-simba-muted'}`}>{l === 'Semua' ? `Semua (${classes.length})` : `Kelas ${l}`}</button>)}</div>
                  <label className="mb-4 flex items-center gap-2 bg-simba-tint px-3 py-2.5 text-sm text-simba-muted"><Search size={16} /><input aria-label="Cari kelas atau wali" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama rombel atau wali..." className="w-full bg-transparent outline-none" /></label>
                  <ul className="space-y-3">{list.map((c) => (
                    <li key={c.id} className={`rounded-2xl p-4 ${current?.id === c.id ? 'bg-simba-tint ring-1 ring-simba-tab/40' : 'bg-simba-bg/60'}`}>
                      <button className="flex w-full items-start justify-between gap-2 text-left" onClick={() => setSel(c.id)}>
                        <span><b className="font-display text-lg font-extrabold">{c.name}</b> <Chip>{c.status === 'archived' ? 'Arsip' : 'Aktif'}</Chip><span className="mt-1 block text-xs text-simba-muted">Wali: {c.homeroom}</span></span>
                        <span className="flex items-center gap-1 text-xs font-bold text-simba-dark">{c.size ?? c.enrolled ?? 0} siswa <ChevronRight size={14} /></span>
                      </button>
                      <div className="mt-3 flex gap-4 text-xs font-semibold">
                        <button className="text-simba-tab hover:underline" onClick={() => setForm(c)} aria-label={`Ubah ${c.name}`}>Ubah</button>
                        <button className="text-simba-muted hover:underline" onClick={() => archive(c)} aria-label={`${c.status === 'archived' ? 'Pulihkan' : 'Arsipkan'} ${c.name}`}>{c.status === 'archived' ? 'Pulihkan' : 'Arsipkan'}</button>
                      </div>
                    </li>))}
                    {list.length === 0 && <li className="py-6 text-center text-sm text-simba-muted">Rombel tidak ditemukan.</li>}
                  </ul>
                </section>
                {current ? <Members cls={current} users={users} version={version} onManage={() => setManage(true)} /> : null}
              </div>
              {manage && current && <ClassMembersModal classItem={current} onClose={() => setManage(false)} onChanged={() => { setVersion((v) => v + 1); state.reload() }} />}
              {form && <FormModal key={form === 'new' ? 'new' : form.id} open title={form === 'new' ? 'Tambah kelas' : 'Ubah kelas'} fields={fields} initial={form === 'new' ? { size: 30 } : form} onSubmit={save} onClose={() => setForm(null)} />}
            </>
          )
        }}
      </AsyncBoundary>
    </>
  )
}
