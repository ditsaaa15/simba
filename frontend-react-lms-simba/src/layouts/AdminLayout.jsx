import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import AdminSidebar from '../components/admin/AdminSidebar.jsx'
import AdminHeader from '../components/admin/AdminHeader.jsx'

// Shell admin sesuai desain Figma: sidebar putih lebar 288px, header berisi pencarian + lonceng + identitas.
export default function AdminLayout() {
  const [open, setOpen] = useState(false)
  return (
    <div className="flex h-screen bg-simba-bg font-sans text-simba-ink">
      <AdminSidebar open={open} onClose={() => setOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader onMenu={() => setOpen(true)} />
        <main className="flex-1 overflow-y-auto px-4 pb-10 pt-2 lg:px-8"><Outlet /></main>
      </div>
    </div>
  )
}
