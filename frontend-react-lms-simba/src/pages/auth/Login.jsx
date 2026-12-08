import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, Lock, UserRound } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.js'
import { serviceMode } from '../../services/mode.js'

const ROLES = [['student', 'Siswa'], ['teacher', 'Guru'], ['admin', 'Admin']]
// Akun demo hanya diisi otomatis & ditampilkan pada mode simulasi (seperti desain Figma); mode API: kolom kosong.
const EMPTY = { identifier: '', password: '' }
const DEMO_DATA = { student: { identifier: '0064829104', password: 'Teladan2025!' }, teacher: { identifier: 'guru', password: 'password123' }, admin: { identifier: 'admin', password: 'password123' } }
const DEMO = serviceMode.mock ? DEMO_DATA : { student: EMPTY, teacher: EMPTY, admin: EMPTY }

function Field({ label, icon: Icon, error, right, ...props }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] font-bold uppercase leading-4 tracking-[0.4px] text-simba-ink">{label}</span>
      <span className="relative block">
        <Icon className="absolute left-3.5 top-3 size-[18px] text-simba-muted" />
        <input {...props} className={`w-full border bg-simba-field py-[11px] pl-[41px] pr-[41px] text-sm leading-5 text-simba-ink outline-none placeholder:text-simba-muted/70 focus:border-simba-dark ${error ? 'border-red-400' : 'border-simba-line'}`} />
        {right && <span className="absolute right-3 top-[9px]">{right}</span>}
      </span>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </label>
  )
}

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [role, setRole] = useState('student')
  const [form, setForm] = useState(DEMO.student)
  const [remember, setRemember] = useState(true)
  const [show, setShow] = useState(false)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to={`/${user.role}`} replace />
  const isStudent = role === 'student'

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.identifier.trim()) errs.identifier = isStudent ? 'NISN wajib diisi.' : 'Email atau username wajib diisi.'
    else if (isStudent && !/^\d{10}$/.test(form.identifier.trim()) && form.identifier.trim().length < 3) errs.identifier = 'NISN terdiri dari 10 digit angka.'
    if (form.password.length < 6) errs.password = 'Kata sandi minimal 6 karakter.'
    setErrors(errs)
    setSubmitError('')
    if (Object.keys(errs).length) return
    setLoading(true)
    try {
      const u = await login(form.identifier, form.password, { remember, role })
      navigate(`/${u.role}`, { replace: true })
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
      <div className="flex flex-col gap-1.5">
        <h2 className="font-display text-2xl font-bold leading-8 tracking-[-0.25px] text-simba-ink">Masuk ke Akun Anda</h2>
        <p className="text-sm leading-5 text-simba-muted">Silakan pilih peran dan masukkan kredensial resmi sekolah.</p>
      </div>
      <div className="flex gap-1 border border-simba-line bg-simba-field p-[5px]" role="tablist" aria-label="Pilih peran pengguna">
        {ROLES.map(([v, l]) => (
          <button key={v} type="button" role="tab" aria-selected={role === v} onClick={() => { setRole(v); setForm(DEMO[v]); setErrors({}); setSubmitError('') }}
            className={`flex-1 rounded-md py-2 text-[13px] font-semibold leading-[18px] ${role === v ? 'bg-simba-tab text-white shadow-[0_1px_1px_rgba(0,0,0,0.05)]' : 'text-simba-muted hover:text-simba-ink'}`}>{l}</button>
        ))}
      </div>
      {submitError && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{submitError}</p>}
      <div className="flex flex-col gap-5">
        <Field label={isStudent ? 'Nomor Induk Siswa Nasional (NISN)' : 'Email atau username'} icon={UserRound} value={form.identifier} error={errors.identifier}
          onChange={(e) => setForm({ ...form, identifier: e.target.value })} placeholder={isStudent ? 'NISN, username, atau email' : 'Email atau username'} autoComplete="username" />
        <Field label="Kata sandi" icon={Lock} type={show ? 'text' : 'password'} value={form.password} error={errors.password} autoComplete="current-password"
          onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Masukkan kata sandi"
          right={<button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}>{show ? <EyeOff className="size-[18px] text-simba-muted" /> : <Eye className="size-[18px] text-simba-muted" />}</button>} />
        <div className="flex items-center justify-between text-[13px] leading-[18px]">
          <label className="flex cursor-pointer items-center gap-[7px] text-simba-muted"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-[18px] rounded-md accent-simba-dark" />Ingat sesi saya</label>
          <Link to="/forgot-password" className="font-semibold text-simba-dark hover:underline">Lupa kata sandi?</Link>
        </div>
        <button disabled={loading} className="flex w-full items-center justify-center gap-2 bg-simba-dark px-5 py-3 text-[13px] font-semibold leading-[18px] text-white hover:bg-[#17490f] disabled:opacity-60">{loading ? 'Memproses...' : <>Masuk ke SIMBA <ArrowRight className="size-[18px]" /></>}</button>
      </div>
      {serviceMode.mock && <p className="rounded-xl border border-simba-line bg-simba-tint p-[17px] text-[13px] leading-[18px] text-simba-muted">Mode simulasi. Siswa: NISN <b className="font-semibold text-simba-ink">0064829104</b>, kata sandi <b className="font-semibold text-simba-ink">Teladan2025!</b>. Guru/Admin: username <b className="font-semibold text-simba-ink">guru</b> atau <b className="font-semibold text-simba-ink">admin</b>, kata sandi <b className="font-semibold text-simba-ink">password123</b>.</p>}
    </form>
  )
}
