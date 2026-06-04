const config = {
  ACTIVO:   { dot: 'bg-emerald-400', text: 'text-emerald-400', bg: 'bg-emerald-400/10', label: 'Activo' },
  INACTIVO: { dot: 'bg-amber-400',   text: 'text-amber-400',   bg: 'bg-amber-400/10',   label: 'Inactivo' },
  RETIRADO: { dot: 'bg-red-400',     text: 'text-red-400',     bg: 'bg-red-400/10',     label: 'Retirado' },
}

export default function StatusBadge({ status }) {
  const c = config[status] ?? config.INACTIVO
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${c.text} ${c.bg}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  )
}
