import { request } from './http'
import { attendance, statsOf } from './attendanceStore'
import { pick } from './mode'
import { attendanceApi } from './api/activityApi'

const find = (id) => {
  if (!attendance.open) throw new Error('Sesi presensi sudah ditutup.')
  const r = attendance.records.find((x) => x.studentId === id)
  if (!r) throw new Error('Siswa tidak ditemukan.')
  return r
}
const nowTime = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }
const noteMethod = { I: 'Izin dicatat guru', S: 'Sakit dicatat guru', A: 'Tanpa keterangan' }

const mockAttendanceService = {
  get: () => request(() => ({ session: attendance.session, open: attendance.open, records: attendance.records, stats: statsOf(attendance.records), history: attendance.history })),
  setStatus: (id, status) => request(() => {
    const r = find(id)
    if (r.status === status) return true
    r.status = status
    if (status === 'H') { if (!r.time) { r.time = nowTime(); r.method = { kind: 'manual', label: 'Manual Guru' } } }
    else { r.time = null; r.method = { kind: 'note', label: noteMethod[status] } }
    return true
  }),
  setNote: (id, note) => request(() => { find(id).note = note; return true }),
  markAllPresent: () => request(() => {
    if (!attendance.open) throw new Error('Sesi presensi sudah ditutup.')
    const todo = attendance.records.filter((r) => r.status === 'A')
    todo.forEach((r) => { r.status = 'H'; r.time = nowTime(); r.method = { kind: 'manual', label: 'Manual Guru' } })
    return todo.length
  }),
  setOpen: (open) => request(() => { attendance.open = open; return open }),
}

// Mode ditentukan VITE_USE_MOCK: mock = data simulasi (demo/vitest), selain itu = API Laravel (services/api).
export const attendanceService = pick(mockAttendanceService, attendanceApi)
