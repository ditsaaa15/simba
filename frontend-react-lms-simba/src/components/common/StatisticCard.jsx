export default function StatisticCard({ label, value, icon: Icon, hint }) {
  return (
    <div className="flex items-center gap-4 rounded-[20px] border border-simba-line bg-white p-5">
      {Icon && <div className="rounded-lg bg-simba-tint p-3 text-simba-dark"><Icon className="size-6" /></div>}
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
        {hint && <p className="text-xs text-slate-400">{hint}</p>}
      </div>
    </div>
  )
}
