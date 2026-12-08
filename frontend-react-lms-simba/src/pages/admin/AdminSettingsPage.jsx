import { useCallback, useState } from 'react'
import { CalendarDays, Landmark, Loader2, ShieldCheck } from 'lucide-react'
import AdminHead from '../../components/admin/AdminHead'
import AsyncBoundary from '../../components/common/AsyncBoundary'
import FormField from '../../components/forms/FormField'
import { useAsync } from '../../hooks/useAsync'
import { useToast } from '../../contexts/ToastContext'
import { settingService } from '../../services'
import Logo from '../../components/common/Logo'

const TABS = [['profil', 'Profil Sekolah', Landmark], ['tahun', 'Tahun Ajaran & Semester', CalendarDays]]

function SettingsForm({ initial, onSaved }) {
  const { notify } = useToast()
  const [f, setF] = useState(initial)
  const [tab, setTab] = useState('profil')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = (k) => (e) => setF((v) => ({ ...v, [k]: e.target.value }))
  const submit = async (e) => {
    e.preventDefault(); setError(''); setSaving(true)
    try { await settingService.update(f); notify('Pengaturan disimpan.', 'success'); onSaved() } catch (err) { setError(err.message) } finally { setSaving(false) }
  }
  return (
    <form id="form-pengaturan" onSubmit={submit} noValidate>
      <AdminHead group="Konfigurasi & Pengaturan" title="Konfigurasi Satdik & Keamanan Data"
        actions={<button type="submit" form="form-pengaturan" className="btn-primary rounded-lg" disabled={saving}>{saving ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />} Simpan Perubahan Konfigurasi</button>} />
      <div className="mb-5 flex flex-wrap gap-3" role="tablist">
        {TABS.map(([k, label, Icon]) => (
          <button type="button" key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold ${tab === k ? 'bg-simba-tab text-white' : 'bg-white text-simba-ink hover:bg-simba-tint'}`}><Icon size={16} />{label}</button>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
        <aside className="self-start rounded-[20px] bg-white p-6 text-center">
          <div className="mx-auto grid size-32 place-items-center rounded-3xl bg-simba-tint"><Logo variant="mark" className="size-20" rounded="rounded-xl" /></div>
          <h2 className="mt-5 font-display text-2xl font-extrabold uppercase">{f.schoolName || 'Nama sekolah'}</h2>
          <p className="text-sm text-simba-muted">Satuan Pendidikan Tingkat Menengah Atas</p>
          <dl className="mt-6 space-y-3 rounded-xl bg-simba-tint p-4 text-left text-sm">
            <div className="flex justify-between gap-3"><dt className="text-simba-muted">Tahun ajaran</dt><dd className="font-bold">{f.academicYear || '-'}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-simba-muted">Semester</dt><dd className="font-bold">{f.semester}</dd></div>
          </dl>
        </aside>
        <section className="rounded-[20px] bg-white p-6">
          <div className="mb-5 flex gap-3"><i className="w-1.5 rounded-full bg-simba-tab" /><div><h2 className="font-display text-xl font-extrabold">{tab === 'profil' ? 'Data Induk Satuan Pendidikan' : 'Tahun Ajaran & Semester Berjalan'}</h2><p className="text-sm text-simba-muted">{tab === 'profil' ? 'Identitas sekolah yang tampil di seluruh aplikasi.' : 'Juga tampil di halaman guru dan siswa.'}</p></div></div>
          {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <div className="space-y-4">
            <div hidden={tab !== 'profil'}><FormField label="Nama sekolah" id="st-school"><input id="st-school" className="input" value={f.schoolName} onChange={set('schoolName')} /></FormField></div>
            <div hidden={tab !== 'tahun'} className="space-y-4">
              <FormField label="Tahun ajaran" id="st-year"><input id="st-year" className="input" value={f.academicYear} onChange={set('academicYear')} placeholder="2026/2027" /></FormField>
              <FormField label="Semester" id="st-sem"><select id="st-sem" className="input" value={f.semester} onChange={set('semester')}><option>Ganjil</option><option>Genap</option></select></FormField>
            </div>
          </div>
        </section>
      </div>
    </form>
  )
}

export default function AdminSettingsPage() {
  const state = useAsync(useCallback(() => settingService.get(), []))
  return <AsyncBoundary state={state}>{(s) => <SettingsForm initial={s} onSaved={state.reload} />}</AsyncBoundary>
}
