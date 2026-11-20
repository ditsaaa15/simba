import { request } from './http'
import { db, nextId, findUser, userName, subjectName, fail } from './db'
import { pick } from './mode'
import { classApi } from './api/masterApi'

const view = (c) => {
  const teachings = db.teachingClasses.filter((t) => t.classId === c.id)
  const studentIds = [...new Set(teachings.flatMap((t) => t.studentIds))]
  return {
    ...c, homeroom: userName(c.homeroomId), studentIds, enrolled: studentIds.length,
    subjects: [...new Set(teachings.map((t) => subjectName(t.subjectId)))],
  }
}

function validate(d, id) {
  if (!d.name?.trim()) fail('Nama kelas wajib diisi.')
  if (db.classes.some((c) => c.id !== id && c.name.toLowerCase() === d.name.trim().toLowerCase())) fail('Nama kelas sudah ada.')
  if (findUser(d.homeroomId)?.role !== 'teacher') fail('Wali kelas harus seorang guru.')
  const n = Number(d.size)
  if (!Number.isInteger(n) || n < 1 || n > 60) fail('Jumlah siswa harus bilangan bulat 1–60.')
}

const teachingView = (t) => ({ subjectId: t.subjectId, name: subjectName(t.subjectId), teacherId: t.teacherId, teacherName: userName(t.teacherId), studentCount: t.studentIds.length })
const activeOf = (classId) => db.teachingClasses.filter((t) => t.classId === Number(classId) && t.status === 'active')

const mockClassService = {
  list: () => request(() => db.classes.map(view)),
  get: (id) => request(() => { const c = db.classes.find((x) => x.id === Number(id)); return c ? view(c) : null }),
  create: (d) => request(() => {
    validate(d)
    const c = { id: nextId('classes'), name: d.name.trim(), homeroomId: Number(d.homeroomId), size: Number(d.size), status: 'active' }
    db.classes.push(c)
    return view(c)
  }),
  update: (id, d) => request(() => {
    const c = db.classes.find((x) => x.id === Number(id))
    if (!c) fail('Kelas tidak ditemukan.')
    validate({ ...c, ...d }, c.id)
    Object.assign(c, { name: (d.name ?? c.name).trim(), homeroomId: Number(d.homeroomId ?? c.homeroomId), size: Number(d.size ?? c.size) })
    return view(c)
  }),
  setStatus: (id, status) => request(() => {
    const c = db.classes.find((x) => x.id === Number(id))
    if (!c) fail('Kelas tidak ditemukan.')
    if (!['active', 'archived'].includes(status)) fail('Status tidak valid.')
    if (status === 'archived' && db.teachingClasses.some((t) => t.classId === c.id && t.status === 'active')) fail('Kelas masih memiliki pengampuan aktif dan tidak dapat diarsipkan.')
    c.status = status
    return view(c)
  }),
  // Mapel pada rombel = pengampuan aktif (kelas + mapel). Siswa rombel dan guru pengampu mapel otomatis mengikutinya.
  subjects: (classId) => request(() => activeOf(classId).map(teachingView)),
  addSubject: (classId, subjectId) => request(() => {
    const c = db.classes.find((x) => x.id === Number(classId))
    if (!c) fail('Kelas tidak ditemukan.')
    if (c.status !== 'active') fail('Kelas diarsipkan. Pulihkan kelas sebelum menambah mapel.')
    const s = db.subjects.find((x) => x.id === Number(subjectId))
    if (!s) fail('Pilih mata pelajaran.')
    if (s.status !== 'active') fail('Mata pelajaran diarsipkan dan tidak bisa ditambahkan.')
    if (activeOf(c.id).some((t) => t.subjectId === s.id)) fail('Mapel ini sudah ada di rombel.')
    const t = { classId: c.id, subjectId: s.id, teacherId: s.teacherId, year: db.settings.academicYear, status: 'active', studentIds: [...new Set(activeOf(c.id).flatMap((x) => x.studentIds))] }
    db.teachingClasses.push(t)
    return teachingView(t)
  }),
  removeSubject: (classId, subjectId) => request(() => {
    const i = db.teachingClasses.findIndex((t) => t.classId === Number(classId) && t.subjectId === Number(subjectId) && t.status === 'active')
    if (i < 0) fail('Mapel tidak ditemukan di rombel ini.')
    if (db.assignments.some((a) => a.classId === Number(classId) && a.subjectId === Number(subjectId))) fail('Mapel masih punya tugas di rombel ini dan tidak dapat dilepas.')
    if (db.materials.some((m) => m.subjectId === Number(subjectId) && m.classIds.includes(Number(classId)))) fail('Mapel masih punya materi di rombel ini dan tidak dapat dilepas.')
    db.teachingClasses.splice(i, 1)
    return true
  }),
}

// Mode ditentukan VITE_USE_MOCK: mock = data simulasi (demo/vitest), selain itu = API Laravel (services/api).
export const classService = pick(mockClassService, classApi)
