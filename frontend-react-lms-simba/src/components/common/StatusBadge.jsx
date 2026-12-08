const styles = {
  active: 'bg-[#c9f5b8] text-simba-dark', open: 'bg-[#c9f5b8] text-simba-dark', published: 'bg-[#c9f5b8] text-simba-dark', ready: 'bg-[#c9f5b8] text-simba-dark', submitted: 'bg-blue-50 text-blue-700',
  inactive: 'bg-slate-100 text-slate-600', closed: 'bg-slate-100 text-slate-600', draft: 'bg-amber-50 text-amber-700',
  pending: 'bg-amber-50 text-amber-700', archived: 'bg-slate-100 text-slate-600',
}
// Teks status ditampilkan dalam bahasa Indonesia; nilai asli (mis. "active") tetap dipakai di data.
const labels = { active: 'Aktif', inactive: 'Nonaktif', pending: 'Menunggu', archived: 'Arsip', open: 'Dibuka', closed: 'Ditutup', published: 'Terbit', draft: 'Draf', ready: 'Siap', submitted: 'Terkirim' }
export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${styles[status] ?? 'bg-slate-100 text-slate-600'}`}>
      {status === 'active' && <i className="size-1.5 rounded-full bg-simba-dark" />}{labels[status] ?? status}
    </span>
  )
}
