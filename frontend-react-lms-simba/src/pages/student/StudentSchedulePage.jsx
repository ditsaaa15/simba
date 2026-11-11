import { useCallback } from 'react'
import PageHeader from '../../components/common/PageHeader'
import EmptyState from '../../components/common/EmptyState'
import AsyncBoundary from '../../components/common/AsyncBoundary'
import { useAsync } from '../../hooks/useAsync'
import { useAuth } from '../../contexts/AuthContext'
import { scheduleService } from '../../services'

const DAYS = [[1, 'Senin'], [2, 'Selasa'], [3, 'Rabu'], [4, 'Kamis'], [5, 'Jumat']]

export default function StudentSchedulePage() {
  const { user } = useAuth()
  const state = useAsync(useCallback(() => scheduleService.forStudent(user.id), [user.id]))
  const todayIndex = new Date().getDay() // 0 = Minggu
  return (
    <>
      <PageHeader title="Jadwal Pelajaran" description="Jadwal mingguan kelas Anda." breadcrumbs={[{ label: 'Beranda', to: '/student/dashboard' }, { label: 'Jadwal' }]} />
      <AsyncBoundary state={state}>
        {(list) => list.length === 0 ? <div className="card"><EmptyState title="Belum ada jadwal" /></div> : (
          <div className="grid gap-3 md:grid-cols-5">
            {DAYS.map(([idx, label]) => {
              const items = list.filter((s) => s.dayIndex === idx)
              return (
                <section key={idx} aria-label={label} className={`card p-3 ${idx === todayIndex ? 'border-brand-500 ring-1 ring-brand-500' : ''}`}>
                  <h2 className="mb-2 text-sm font-semibold text-slate-900">{label}{idx === todayIndex && <span className="ml-1 text-xs font-normal text-brand-600">(hari ini)</span>}</h2>
                  {items.length === 0 ? <p className="text-sm text-slate-400">Tidak ada jadwal</p> : (
                    <ul className="space-y-2">
                      {items.map((s) => (
                        <li key={s.id} className="rounded-lg bg-brand-50 p-3 text-sm">
                          <p className="font-medium text-slate-900">{s.subjectName}</p>
                          <p className="text-slate-600">{s.time} · {s.room}</p>
                          <p className="text-xs text-slate-500">{s.teacherName}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )
            })}
          </div>
        )}
      </AsyncBoundary>
    </>
  )
}
