import { Hammer } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'

// Halaman admin dari desain yang belum dibangun. Sengaja tidak menampilkan data palsu.
export default function AdminComingSoon({ title, description }) {
  return (
    <>
      <PageHeader title={title} description={description} breadcrumbs={[{ label: 'Beranda' }, { label: title }]} />
      <div className="panel flex flex-col items-center gap-3 py-16 text-center">
        <span className="rounded-xl bg-brand-100 p-4 text-brand-600"><Hammer size={28} /></span>
        <h2 className="text-lg font-bold text-slate-900">Halaman ini sedang dibangun</h2>
        <p className="max-w-md text-sm text-slate-500">Tampilan mengikuti desain admin; data akan diambil dari server. Belum ada data yang bisa ditampilkan di sini.</p>
      </div>
    </>
  )
}
