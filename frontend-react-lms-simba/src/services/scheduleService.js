import { request } from './http'
import { db, className, subjectName, userName, studentClassIds } from './db'
import { pick } from './mode'
import { scheduleApi } from './api/activityApi'

const view = (s) => ({ ...s, className: className(s.classId), subjectName: subjectName(s.subjectId), teacherName: userName(s.teacherId) })
const sorted = (list) => [...list].sort((a, b) => a.dayIndex - b.dayIndex || a.time.localeCompare(b.time)).map(view)

const mockScheduleService = {
  list: () => request(() => sorted(db.schedules)),
  forStudent: (uid) => request(() => sorted(db.schedules.filter((s) => studentClassIds(uid).includes(s.classId)))),
  forTeacher: (uid) => request(() => sorted(db.schedules.filter((s) => s.teacherId === Number(uid)))),
}

// Mode ditentukan VITE_USE_MOCK: mock = data simulasi (demo/vitest), selain itu = API Laravel (services/api).
export const scheduleService = pick(mockScheduleService, scheduleApi)
