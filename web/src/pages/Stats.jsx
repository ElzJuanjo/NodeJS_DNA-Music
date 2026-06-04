import { useState, useEffect } from 'react'
import { BarChart3, Users, Building2, Music } from 'lucide-react'
import { getStats } from '../services/statsService'
import StatusBadge from '../components/StatusBadge'

function Card({ children, className = '' }) {
  return (
    <div className={`bg-slate-900 rounded-xl border border-slate-800 p-5 ${className}`}>
      {children}
    </div>
  )
}

function CardTitle({ icon: Icon, children }) {
  return (
    <div className="flex items-center gap-2 mb-5">
      <Icon className="w-4 h-4 text-violet-400" />
      <h2 className="font-semibold text-slate-200 text-sm">{children}</h2>
    </div>
  )
}

export default function Stats() {
  const [stats, setStats]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState(null)

  useEffect(() => {
    getStats()
      .then(setStats)
      .catch(() => setError('No se pudieron cargar las estadísticas'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-violet-600/30 border-t-violet-500 rounded-full animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 text-red-400 text-sm">{error}</div>
    )
  }

  const total = stats.totalEstudiantes || 1

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-xl font-semibold text-white">Estadísticas</h1>
        <p className="text-slate-500 text-sm mt-0.5">Vista global del sistema académico</p>
      </div>

      {/* Global numbers */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: stats.totalEstudiantes, color: 'text-violet-400 bg-violet-500/10' },
          { label: 'Activos',   value: stats.porEstado.ACTIVO,   color: 'text-emerald-400 bg-emerald-500/10' },
          { label: 'Inactivos', value: stats.porEstado.INACTIVO, color: 'text-amber-400 bg-amber-500/10' },
          { label: 'Retirados', value: stats.porEstado.RETIRADO, color: 'text-red-400 bg-red-500/10' },
        ].map(({ label, value, color }) => (
          <Card key={label}>
            <p className={`text-3xl font-bold tabular-nums ${color.split(' ')[0]}`}>{value}</p>
            <p className="text-slate-500 text-sm mt-1">{label}</p>
            <div className={`mt-2 inline-flex px-2 py-0.5 rounded-full text-xs ${color}`}>
              {total > 0 ? `${Math.round((value / total) * 100)}%` : '0%'}
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Por sede — detallado */}
        <Card>
          <CardTitle icon={Building2}>Estado por Sede</CardTitle>
          <div className="space-y-4">
            {stats.porSede.map(s => (
              <div key={s.sedeId} className="border border-slate-800 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-medium text-slate-200 text-sm">{s.sedeName}</p>
                    <p className="text-xs text-slate-500">{s.city}</p>
                  </div>
                  <span className="text-lg font-bold text-slate-300 tabular-nums">{s.total}</span>
                </div>
                <div className="flex gap-3 flex-wrap">
                  {[
                    ['ACTIVO',   s.activos],
                    ['INACTIVO', s.inactivos],
                    ['RETIRADO', s.retirados],
                  ].map(([status, count]) => (
                    count > 0 && (
                      <div key={status} className="flex items-center gap-1.5">
                        <StatusBadge status={status} />
                        <span className="text-xs text-slate-500 tabular-nums">{count}</span>
                      </div>
                    )
                  ))}
                </div>
                {/* Mini progress bars */}
                <div className="mt-3 flex gap-0.5 h-1.5 rounded-full overflow-hidden">
                  {s.activos > 0   && <div className="bg-emerald-500" style={{ width: `${(s.activos / s.total) * 100}%` }} />}
                  {s.inactivos > 0 && <div className="bg-amber-500"   style={{ width: `${(s.inactivos / s.total) * 100}%` }} />}
                  {s.retirados > 0 && <div className="bg-red-500"     style={{ width: `${(s.retirados / s.total) * 100}%` }} />}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Top programas */}
        <Card>
          <CardTitle icon={Music}>Programas más Populares</CardTitle>
          <div className="space-y-3">
            {stats.programasTop.length === 0 ? (
              <p className="text-slate-500 text-sm">Sin datos</p>
            ) : stats.programasTop.map((p, i) => {
              const max = stats.programasTop[0]?.total || 1
              const pct = Math.round((p.total / max) * 100)
              return (
                <div key={p.programa} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-600 tabular-nums w-4">#{i + 1}</span>
                      <span className="text-slate-300">{p.programa}</span>
                    </div>
                    <span className="text-violet-400 font-semibold tabular-nums">{p.total}</span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-violet-500 rounded-full transition-all duration-700"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-3.5 h-3.5 text-slate-500" />
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Resumen global</p>
            </div>
            <div className="flex gap-3 flex-wrap">
              <StatusBadge status="ACTIVO" />
              <span className="text-sm text-slate-400">{stats.porEstado.ACTIVO} estudiantes</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
