import { useCallback, useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'
import StatusBadge from '../../components/common/StatusBadge'
import ConfirmationDialog from '../../components/common/ConfirmationDialog'
import AsyncBoundary from '../../components/common/AsyncBoundary'
import DataTable from '../../components/tables/DataTable'
import FormModal from '../../components/forms/FormModal'
import { useAsync } from '../../hooks/useAsync'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import { userService, serviceMode } from '../../services'
import { roleLabel } from '../../utils/format'

const searchKeys = ['name', 'email', 'username']
const roles = Object.entries(roleLabel).map(([value, label]) => ({ value, label }))
const statuses = [{ value: 'active', label: 'Aktif' }, { value: 'inactive', label: 'Nonaktif' }, { value: 'pending', label: 'Menunggu' }]

export default function AdminUsersPage() {
  const { user: me } = useAuth()
  const { notify } = useToast()
  const state = useAsync(useCallback(() => userService.list(), []))
  const [role, setRole] = useState('')
  const [form, setForm] = useState(null) // null | 'new' | user
  const [toggle, setToggle] = useState(null)

  const fields = useMemo(() => [
    { name: 'name', label: 'Nama', required: true },
    { name: 'email', label: 'Email', type: 'email', required: true },
    { name: 'username', label: 'Username', required: true },
    { name: 'role', label: 'Peran', type: 'select', options: roles, required: true },
    { name: 'status', label: 'Status', type: 'select', options: statuses, required: true },
    ...(serviceMode.live ? [
      { name: 'nisn', label: 'NISN', hint: 'Wajib untuk siswa (10 digit). Dipakai untuk login.' },
      { name: 'nip', label: 'NIP', hint: 'Wajib untuk guru (18 digit). Dipakai untuk login.' },
    ] : []),
    serviceMode.live
      ? { name: 'password', label: 'Kata sandi sementara', type: 'password', hint: 'Wajib saat membuat akun: minimal 10 karakter, huruf besar, huruf kecil, dan angka. Kosongkan saat mengubah bila tidak diganti.' }
      : { name: 'password', label: 'Kata sandi sementara (demo)', type: 'password', hint: 'Opsional. Hanya disimpan di memori; kosongkan bila akun belum boleh login.' },
  ], [])

  const save = async (v) => {
    if (form === 'new') await userService.create(v)
    else await userService.update(form.id, v, me.id)
    notify(form === 'new' ? 'Pengguna ditambahkan (simulasi).' : 'Pengguna diperbarui (simulasi).', 'success')
    setForm(null); state.reload()
  }
  const flip = async () => {
    const next = toggle.status === 'active' ? 'inactive' : 'active'
    try { await userService.setStatus(toggle.id, next, me.id); notify(next === 'active' ? 'Akun diaktifkan.' : 'Akun dinonaktifkan.', 'success'); state.reload() }
    catch (e) { notify(e.message, 'error') }
    setToggle(null)
  }

  return (
    <>
      <PageHeader title="Pengguna" description="Kelola akun siswa, guru, dan administrator." breadcrumbs={[{ label: 'Beranda', to: '/admin/dashboard' }, { label: 'Pengguna' }]}
        actions={<button className="btn-primary" onClick={() => setForm('new')}><Plus size={16} /> Tambah pengguna</button>} />
      <AsyncBoundary state={state}>
        {(users) => {
          const rows = users.filter((u) => !role || u.role === role)
          const columns = [
            { key: 'name', header: 'Nama' }, { key: 'username', header: 'Username' }, { key: 'email', header: 'Email' },
            { key: 'role', header: 'Peran', render: (r) => roleLabel[r.role] },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
            { key: 'act', header: '', render: (r) => (
              <span className="flex gap-3 whitespace-nowrap">
                <button className="text-brand-600 hover:underline" onClick={() => setForm(r)} aria-label={`Ubah ${r.name}`}>Ubah</button>
                {r.id !== me.id && <button className="text-slate-600 hover:underline" onClick={() => setToggle(r)} aria-label={`${r.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'} ${r.name}`}>{r.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}</button>}
              </span>
            ) },
          ]
          return (
            <>
              <div className="mb-4"><select aria-label="Filter peran" className="input w-auto" value={role} onChange={(e) => setRole(e.target.value)}><option value="">Semua peran</option>{roles.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}</select></div>
              <DataTable columns={columns} rows={rows} searchKeys={searchKeys} searchPlaceholder="Cari nama, email, username" />
            </>
          )
        }}
      </AsyncBoundary>
      {form && <FormModal key={form === 'new' ? 'new' : form.id} open title={form === 'new' ? 'Tambah pengguna' : 'Ubah pengguna'} fields={fields} initial={form === 'new' ? { role: 'student', status: 'active' } : form} onSubmit={save} onClose={() => setForm(null)} />}
      <ConfirmationDialog open={!!toggle} title={toggle?.status === 'active' ? 'Nonaktifkan akun?' : 'Aktifkan akun?'}
        message={toggle && `${toggle.name} ${toggle.status === 'active' ? 'tidak akan bisa masuk lagi sampai diaktifkan kembali.' : 'akan bisa masuk kembali.'}`}
        confirmLabel={toggle?.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'} onCancel={() => setToggle(null)} onConfirm={flip} />
    </>
  )
}
