import { teacherHome } from '../data/teacherHome'
import { users } from '../data/mock'

export const profileStore = {
  name: users.find((u) => u.id === 2)?.name ?? 'Guru', // sama dengan akun guru yang login (dashboard memakai nama ini juga) nip: teacherHome.nip, nuptk: '8443760662300052', subject: `${teacherHome.subject} (Fase E - Kelas X & XI)`,
  email: 'guru@simba.test', phone: '+62 812-9843-2210', address: 'Kebayoran Baru, Jakarta Selatan, DKI Jakarta 12130',
  photo: null, twoFA: true, updatedAt: null,
  otherSessions: [{ id: 2, device: 'Safari di iPhone', location: 'Semarang, Indonesia', lastActive: 'Kemarin 20:14' }],
}
