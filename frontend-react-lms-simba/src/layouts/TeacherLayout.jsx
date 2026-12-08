import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import TeacherSidebar, { TeacherMenuButton } from '../components/layout/TeacherSidebar.jsx'

// Shell guru sesuai Figma: sidebar putih + kanvas hijau muda tanpa header atas.
export default function TeacherLayout() {
  const [open, setOpen] = useState(false)
  return (
    <div className="flex h-screen bg-simba-bg font-sans text-simba-ink">
      <TeacherSidebar open={open} onClose={() => setOpen(false)} />
      <TeacherMenuButton onClick={() => setOpen(true)} />
      <main className="min-w-0 flex-1 overflow-y-auto px-4 pb-10 pt-14 lg:px-6 lg:pt-6"><Outlet /></main>
    </div>
  )
}
