// Kepala halaman admin gaya desain prototype: "SIMBA Admin › Grup" + judul besar + aksi di kanan.
export default function AdminHead({ group, title, description, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="mb-1 text-sm text-simba-muted">SIMBA Admin › <span className="font-semibold text-simba-ink">{group}</span></p>
        <h1 className="font-display text-3xl font-extrabold text-simba-ink sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 text-sm text-simba-ink">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
