// Tahap 8 (mode mock): admin menambah/mengeluarkan siswa pada rombel; siswa ikut mendapat mapel rombel.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../routes'
import { AuthProvider } from '../contexts/AuthContext'
import { ToastProvider } from '../contexts/ToastContext'
import { classService, studentService, userService } from '../services'
import { resetDb } from '../services/db'

const T = { timeout: 5000 }
beforeEach(() => { resetDb(); localStorage.clear() })
const siswa = (n, status = 'active') => userService.create({ name: `Siswa Uji ${n}`, email: `uji${n}@simba.test`, username: `uji${n}`, role: 'student', status, nisn: `99000000${n}` })
const idsOf = async (classId) => (await classService.members(classId)).map((m) => m.id)

test('layanan: tambah siswa -> ikut mapel rombel; validasi, atomik, keluarkan, dan kelas tanpa mapel', async () => {
  const a = await siswa(1); const b = await siswa(2); const c = await siswa(3)
  expect(await idsOf(1)).toEqual(expect.arrayContaining([3, 4]))

  await classService.addMembers(1, [a.id, b.id])
  expect(await idsOf(1)).toEqual(expect.arrayContaining([a.id, b.id]))
  expect((await studentService.listSubjects(a.id)).map((s) => s.name)).toContain('Matematika')
  expect((await classService.get(1)).enrolled).toBe((await idsOf(1)).length)

  await expect(classService.addMembers(1, [a.id])).rejects.toThrow('sudah menjadi anggota')
  await expect(classService.addMembers(1, [6])).rejects.toThrow('belum aktif') // siswa 6 berstatus pending
  await expect(classService.addMembers(1, [2])).rejects.toThrow('berperan siswa') // pengguna 2 = guru
  await expect(classService.addMembers(1, [])).rejects.toThrow('minimal satu')
  await expect(classService.addMembers(1, [c.id, a.id])).rejects.toThrow() // atomik: c tidak ikut masuk
  expect(await idsOf(1)).not.toContain(c.id)

  await classService.removeMember(1, a.id)
  expect(await idsOf(1)).not.toContain(a.id)
  expect(await studentService.listSubjects(a.id)).toEqual([])
  await expect(classService.removeMember(1, a.id)).rejects.toThrow('bukan anggota')

  // Kelas baru tanpa mapel tetap bisa menampung anggota; mapel yang ditambahkan kemudian ikut ke anggota.
  const k = await classService.create({ name: 'XII Uji', homeroomId: 2, size: 30 })
  await classService.addMembers(k.id, [b.id])
  expect(await idsOf(k.id)).toEqual([b.id])
  await classService.addSubject(k.id, 3)
  expect((await studentService.listSubjects(b.id)).map((s) => s.name)).toContain('Fisika')
  await expect(userService.update(b.id, { ...b, role: 'teacher' })).rejects.toThrow('terdaftar di kelas')

  // Kelas diarsipkan: anggota tidak dapat diubah.
  const kosong = await classService.create({ name: 'XII Kosong', homeroomId: 2, size: 30 })
  await classService.setStatus(kosong.id, 'archived')
  await expect(classService.addMembers(kosong.id, [c.id])).rejects.toThrow('diarsipkan')
})

test('halaman Rombel: Kelola siswa menambah dan mengeluarkan siswa', async () => {
  const user = userEvent.setup()
  await siswa(7)
  localStorage.setItem('simba_mock_session', JSON.stringify({ id: 1, name: 'Admin Simba', role: 'admin', status: 'active' }))
  render(<MemoryRouter initialEntries={['/admin/classes']}><ToastProvider><AuthProvider><App /></AuthProvider></ToastProvider></MemoryRouter>)
  await user.click(await screen.findByRole('button', { name: 'Kelola siswa X IPS 2' }, T))
  const dialog = await screen.findByRole('dialog', { name: 'Siswa rombel X IPS 2' }, T)

  await user.click(await within(dialog).findByLabelText(/Siswa Uji 7/, {}, T))
  await user.click(within(dialog).getByRole('button', { name: 'Tambah 1 siswa' }))
  expect(await within(dialog).findByLabelText('Keluarkan Siswa Uji 7', {}, T)).toBeInTheDocument()
  expect(await screen.findByText('1 siswa ditambahkan ke rombel.', {}, T)).toBeInTheDocument()

  await user.click(within(dialog).getByLabelText('Keluarkan Siswa Uji 7'))
  expect(await screen.findByText('Siswa dikeluarkan dari rombel.', {}, T)).toBeInTheDocument()
}, 60000)
