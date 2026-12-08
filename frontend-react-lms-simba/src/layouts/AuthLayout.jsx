import { Outlet } from 'react-router-dom'
import { BookCheck, ClipboardCheck, UserCheck } from 'lucide-react'
import Logo from '../components/common/Logo.jsx'

// Sesuai Figma "lOGIN newww": dua kartu setinggi sama (maks. 1024px), sudut 20px, latar #f3f7f0.
export default function AuthLayout() {
  return (
    <div className="theme-simba flex min-h-screen items-center justify-center bg-simba-bg px-4 py-8 font-sans text-simba-ink lg:px-7">
      <div className="flex w-full max-w-5xl flex-col gap-6 lg:flex-row lg:items-stretch">
        <aside className="flex flex-1 flex-col gap-8 rounded-[20px] bg-simba-dark p-8 text-white shadow-[0_1px_1px_rgba(0,0,0,0.05)] lg:p-10">
          <div className="flex items-center gap-4">
            <Logo className="size-12" rounded="rounded-xl" />
            <div className="flex flex-col gap-1">
              <span className="w-fit rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold uppercase leading-4 tracking-[0.4px]">E-LEARNING</span>
              <p className="font-display text-[15px] font-bold leading-[22px]">SMAN 1 Teladan</p>
            </div>
          </div>
          <div className="flex flex-1 flex-col justify-center gap-4 py-8 lg:min-h-[206px]">
            <h1 className="font-display text-4xl font-extrabold leading-[44px] tracking-[-0.5px]">SIMBA LMS</h1>
            <p className="font-display text-lg font-bold leading-[26px] tracking-[-0.15px] text-[#d8ebd0]">Sistem Informasi Manajemen Belajar Aktif</p>
            <p className="max-w-[606px] text-sm leading-5 text-white/90">Satu portal terpadu untuk kemudahan presensi, asesmen digital (CBT), dan pemantauan rapor berkala civitas SMAN 1 Teladan.</p>
          </div>
          <ul className="hidden flex-wrap items-center gap-6 border-t border-white/20 pt-[21px] text-[13px] leading-[18px] lg:flex">
            <li className="flex items-center gap-2"><UserCheck className="size-[18px]" />Presensi</li>
            <li className="flex items-center gap-2"><ClipboardCheck className="size-[18px]" />Asesmen CBT</li>
            <li className="flex items-center gap-2"><BookCheck className="size-[18px]" />Rapor</li>
          </ul>
        </aside>
        <main className="flex flex-1 flex-col justify-center rounded-[20px] border border-simba-line bg-white p-8 shadow-[0_1px_1px_rgba(0,0,0,0.05)] lg:p-[41px]"><Outlet /></main>
      </div>
    </div>
  )
}
