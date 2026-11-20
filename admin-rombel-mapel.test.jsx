// Tahap 7A (mode mock): admin menambah/melepas mapel pada rombel; siswa dan guru ikut mendapatkannya.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../routes'
import { AuthProvider } from '../contexts/AuthContext'
import { ToastProvider } from '../contexts/ToastContext'
import { classService, studentService, teacherService } from '../services'
import { resetDb } from '../services/db'

const T = { timeout: 5000 }
beforeEach(() => { resetDb(); localStorage.clear() })

test('layanan: tambah mapel ke rombel -> siswa & guru mendapatkannya; duplikat dan lepas dijaga', async () => {
  // Kelas 1 (X IPA 1) berisi siswa 3 & 4, mapel awal: Matematika (guru 2). Fisika (guru 2) belum ada.
  expect((await classService.subjects(1)).map((s) => s.name)).toEqual(['Matematika'])
  const added = await classService.addSubject(1, 3)
  expect(added).toMatchObject({ name: 'Fisika', teacherId: 2, studentCount: 2 })
  expect((await studentService.listSubjects(3)).map((s) => s.name)).toContain('Fisika')
  expect((await studentService.listSubjects(4)).map((s) => s.name)).toContain('Fisika')
  expect((await studentService.listSubjects(6)).map((s) => s.name)).not.toContain('Fisika') // siswa rombel lain
  expect((await teacherService.listClasses()).some((c) => c.name === 'X IPA 1' && c.subject === 'Fisika')).toBe(true)
  await expect(classService.addSubject(1, 3)).rejects.toThrow('sudah ada')
  await expect(classService.addSubject(1, 99)).rejects.toThrow('Pilih mata pelajaran')
  await expect(classService.removeSubject(1, 1)).rejects.toThrow('tugas') // Matematika masih punya tugas di rombel ini
  await classService.removeSubject(1, 3)
  expect((await studentService.listSubjects(3)).map((s) => s.name)).not.toContain('Fisika')
})

test('halaman Rombel: Kelola mapel menambah dan melepas mapel', async () => {
  const user = userEvent.setup()
  localStorage.setItem('simba_mock_session', JSON.stringify({ id: 1, name: 'Admin Simba', role: 'admin', status: 'active' }))
  render(<MemoryRouter initialEntries={['/admin/classes']}><ToastProvider><AuthProvider><App /></AuthProvider></ToastProvider></MemoryRouter>)
  await user.click(await screen.findByRole('button', { name: 'Kelola mapel X IPS 2' }, T))
  const dialog = await screen.findByRole('dialog', { name: 'Mapel rombel X IPS 2' }, T)
  expect(await within(dialog).findByText('Matematika', {}, T)).toBeInTheDocument()
  await user.selectOptions(await within(dialog).findByLabelText('Pilih mapel', {}, T), 'Fisika — Bu Ratna Wulandari')
  await user.click(within(dialog).getByRole('button', { name: 'Tambah mapel' }))
  expect(await within(dialog).findByLabelText('Lepas Fisika', {}, T)).toBeInTheDocument()
  expect(await screen.findByText('Mapel ditambahkan ke rombel.', {}, T)).toBeInTheDocument()
  await user.click(within(dialog).getByLabelText('Lepas Fisika'))
  expect(await screen.findByText('Mapel dilepas dari rombel.', {}, T)).toBeInTheDocument()
}, 60000)
