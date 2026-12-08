import { ChevronLeft, ChevronRight } from 'lucide-react'

// Mendukung dua bentuk prop: `pages` (versi siswa) dan `totalPages` (halaman guru/admin). `info` = teks kiri (opsional).
export default function Pagination({ page, pages, totalPages, onChange, info }) {
  const total = Math.max(1, pages ?? totalPages ?? 1)
  const nums = [...new Set([1, page - 1, page, page + 1, total])].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b)
  const btn = 'grid size-8 place-items-center rounded-md text-sm font-semibold disabled:opacity-40'
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-simba-line px-4 py-3 text-sm text-simba-muted">
      <span>{info ?? `Halaman ${page} dari ${total}`}</span>
      <div className="flex items-center gap-1">
        <button disabled={page <= 1} onClick={() => onChange(page - 1)} className={btn} aria-label="Sebelumnya"><ChevronLeft className="size-4" /></button>
        {nums.map((n, i) => (
          <span key={n} className="flex items-center gap-1">
            {i > 0 && n - nums[i - 1] > 1 && <span>…</span>}
            <button onClick={() => onChange(n)} aria-current={n === page ? 'page' : undefined} className={`${btn} ${n === page ? 'bg-simba-tab text-white' : 'hover:bg-simba-tint'}`}>{n}</button>
          </span>
        ))}
        <button disabled={page >= total} onClick={() => onChange(page + 1)} className={btn} aria-label="Berikutnya"><ChevronRight className="size-4" /></button>
      </div>
    </div>
  )
}
