import { Search } from 'lucide-react'

export default function SearchBar({ value, onChange, placeholder = 'Cari...' }) {
  return (
    <div className="relative w-full max-w-xs">
      <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        className="w-full border border-simba-line bg-simba-field py-2 pl-9 pr-3 text-sm outline-none focus:border-simba-dark" />
    </div>
  )
}
