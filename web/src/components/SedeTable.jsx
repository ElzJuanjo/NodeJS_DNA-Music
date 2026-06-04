import { Pencil, Trash2, Building2 } from 'lucide-react'

export default function SedeTable({ sedes, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-800">
            {['Sede', 'Ciudad', 'Dirección', 'Estado', 'Acciones'].map(h => (
              <th key={h} className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/60">
          {sedes.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-4 py-12 text-center">
                <Building2 className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                <p className="text-slate-500">No hay sedes registradas</p>
              </td>
            </tr>
          ) : sedes.map(sede => (
            <tr key={sede.id} className="hover:bg-slate-800/40 transition-colors group">
              <td className="px-4 py-3.5">
                <p className="font-medium text-slate-200">{sede.name}</p>
              </td>
              <td className="px-4 py-3.5 text-slate-400">{sede.city}</td>
              <td className="px-4 py-3.5 text-slate-400 max-w-xs truncate">{sede.address}</td>
              <td className="px-4 py-3.5">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  sede.isActive
                    ? 'text-emerald-400 bg-emerald-400/10'
                    : 'text-slate-400 bg-slate-400/10'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${sede.isActive ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                  {sede.isActive ? 'Activa' : 'Inactiva'}
                </span>
              </td>
              <td className="px-4 py-3.5">
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => onEdit(sede)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-violet-400 hover:bg-violet-500/10 transition-colors"
                    title="Editar"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDelete(sede)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    title="Eliminar"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
