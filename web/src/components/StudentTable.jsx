import { useState, useMemo } from 'react'
import { Search, Pencil, Trash2, UserX, SlidersHorizontal } from 'lucide-react'
import StatusBadge from './StatusBadge'
import { useAuth } from '../context/AuthContext'

const STATUS_FILTERS = ['Todos', 'ACTIVO', 'INACTIVO', 'RETIRADO']

export default function StudentTable({ students, sedes, onEdit, onDelete }) {
  const { isAdmin } = useAuth()
  const [search, setSearch]         = useState('')
  const [sedeFilter, setSedeFilter]  = useState('')
  const [statusFilter, setStatusFilter] = useState('Todos')
  const [showFilters, setShowFilters] = useState(false)

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return students.filter(s => {
      const matchSearch = !q || s.fullName.toLowerCase().includes(q)
        || s.documentId.includes(q)
        || s.email.toLowerCase().includes(q)
      const matchSede   = !sedeFilter || s.sedeId === sedeFilter
      const matchStatus = statusFilter === 'Todos' || s.status === statusFilter
      return matchSearch && matchSede && matchStatus
    })
  }, [students, search, sedeFilter, statusFilter])

  const sedeMap = useMemo(() =>
    Object.fromEntries(sedes.map(s => [s.id, s.name])), [sedes])

  const activeFilters = (sedeFilter ? 1 : 0) + (statusFilter !== 'Todos' ? 1 : 0)

  return (
    <div className="space-y-3">
      {/* Search + filter toggle */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
          <input
            className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-xl pl-9 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 placeholder:text-slate-600 transition-colors"
            placeholder="Buscar por nombre, documento o email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <button
          onClick={() => setShowFilters(v => !v)}
          className={[
            'relative flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-colors shrink-0',
            showFilters || activeFilters > 0
              ? 'bg-violet-600/15 border-violet-500/30 text-violet-400'
              : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200 hover:bg-slate-700',
          ].join(' ')}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline">Filtros</span>
          {activeFilters > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-violet-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
              {activeFilters}
            </span>
          )}
        </button>
      </div>

      {/* Filter panel — expandible */}
      {showFilters && (
        <div className="flex flex-col sm:flex-row gap-3 p-4 bg-slate-900 rounded-xl border border-slate-800 animate-slide-in">
          {isAdmin && (
            <div className="flex-1">
              <label className="block text-xs text-slate-500 mb-1.5">Sede</label>
              <select
                className="w-full bg-slate-800 border border-slate-700 text-slate-300 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                value={sedeFilter}
                onChange={e => setSedeFilter(e.target.value)}
              >
                <option value="">Todas las sedes</option>
                {sedes.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          )}
          <div className={isAdmin ? '' : 'sm:w-48'}>
            <label className="block text-xs text-slate-500 mb-1.5">Estado</label>
            <select
              className="w-full bg-slate-800 border border-slate-700 text-slate-300 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              {STATUS_FILTERS.map(s => (
                <option key={s} value={s}>{s === 'Todos' ? 'Todos los estados' : s}</option>
              ))}
            </select>
          </div>
          {activeFilters > 0 && (
            <button
              onClick={() => { setSedeFilter(''); setStatusFilter('Todos') }}
              className="self-end text-xs text-slate-500 hover:text-red-400 transition-colors py-2 whitespace-nowrap"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      <p className="text-xs text-slate-500 px-1">
        {filtered.length} de {students.length} estudiante{students.length !== 1 ? 's' : ''}
      </p>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-sm min-w-125">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/50">
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Estudiante</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Programa</th>
              {isAdmin && (
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden lg:table-cell">Sede</th>
              )}
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Estado</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={isAdmin ? 5 : 4} className="px-4 py-14 text-center">
                  <UserX className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                  <p className="text-slate-500 text-sm">No se encontraron estudiantes</p>
                  {(search || activeFilters > 0) && (
                    <p className="text-slate-600 text-xs mt-1">Intenta con otros filtros</p>
                  )}
                </td>
              </tr>
            ) : filtered.map(student => (
              <tr key={student.id} className="hover:bg-slate-800/30 transition-colors">
                <td className="px-4 py-3.5">
                  <p className="font-medium text-slate-200 leading-tight">{student.fullName}</p>
                  <p className="text-xs text-slate-500 mt-0.5 truncate max-w-48">{student.email}</p>
                  {/* Programa en mobile (cuando la columna está oculta) */}
                  <p className="text-xs text-slate-600 mt-0.5 md:hidden">{student.program}</p>
                </td>
                <td className="px-4 py-3.5 text-slate-400 hidden md:table-cell">
                  {student.program}
                </td>
                {isAdmin && (
                  <td className="px-4 py-3.5 text-slate-400 hidden lg:table-cell">
                    {sedeMap[student.sedeId] ?? '—'}
                  </td>
                )}
                <td className="px-4 py-3.5">
                  <StatusBadge status={student.status} />
                </td>
                <td className="px-4 py-3.5">
                  {/* Botones siempre visibles (touch-friendly) */}
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => onEdit(student)}
                      className="p-2 rounded-lg text-slate-500 hover:text-violet-400 hover:bg-violet-500/10 active:bg-violet-500/20 transition-colors"
                      aria-label="Editar estudiante"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDelete(student)}
                      className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 active:bg-red-500/20 transition-colors"
                      aria-label="Eliminar estudiante"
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
    </div>
  )
}
