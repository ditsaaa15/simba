import { useMemo, useState } from 'react'
import SearchBar from './SearchBar.jsx'
import Pagination from './Pagination.jsx'
import { EmptyState } from '../common/States.jsx'

// columns: [{ key, header | label, render?(row) }]. Pencarian & paginasi di sisi klien.
// searchKeys: kolom yang dicari (bawaan: semua nilai baris). toolbar: elemen tambahan di samping pencarian (mis. tab peran).
export default function DataTable({ columns, rows, pageSize = 5, searchPlaceholder, searchKeys = [], toolbar = null, variant = 'default' }) {
  const admin = variant === 'admin'
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    const get = (r) => (searchKeys.length ? searchKeys.map((k) => r[k]) : Object.values(r))
    return rows.filter((r) => get(r).some((v) => String(v ?? '').toLowerCase().includes(q)))
  }, [rows, query, searchKeys])

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pages)
  const from = (current - 1) * pageSize
  const visible = filtered.slice(from, from + pageSize)
  const info = filtered.length ? `Menampilkan ${from + 1}-${from + visible.length} dari ${filtered.length}` : undefined

  return (
    <div className="overflow-hidden rounded-[20px] border border-simba-line bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <SearchBar value={query} onChange={(v) => { setQuery(v); setPage(1) }} placeholder={searchPlaceholder} />
        {toolbar}
      </div>
      {visible.length === 0 ? <EmptyState title="Data tidak ditemukan" description="Coba kata kunci lain." /> : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={`bg-simba-tint text-xs uppercase tracking-wide text-simba-muted ${admin ? 'font-bold' : 'font-semibold'}`}>
              <tr>{columns.map((c) => <th key={c.key} className="px-4 py-3.5 font-bold">{c.header ?? c.label}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-simba-line/60">
              {visible.map((r, i) => (
                <tr key={r.key ?? r.id ?? i} className="hover:bg-simba-bg/70">
                  {columns.map((c) => <td key={c.key} className="px-4 py-4 text-simba-ink">{c.render ? c.render(r) : r[c.key]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={current} pages={pages} onChange={setPage} info={info} />
    </div>
  )
}
