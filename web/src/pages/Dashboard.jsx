import { useState, useEffect } from 'react'
import { Users, UserCheck, UserMinus, UserX, TrendingUp, Building2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getStats } from '../services/statsService'
import { getStudents } from '../services/studentService'

function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800 p-4 md:p-5 flex items-center gap-3 md:gap-4">
      <div className={`w-10 h-10 md:w-11 md:h-11 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
        <Icon className="w-4.5 h-4.5 md:w-5 md:h-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xl md:text-2xl font-bold text-white tabular-nums">{value}</p>
        <p className="text-xs md:text-sm text-slate-500 leading-tight">{label}</p>
        {sub && <p className="text-xs text-slate-600 mt-0.5 hidden sm:block">{sub}</p>}
      </div>
    </div>
  )
}

function SedeBar({ name, total, globalTotal, activos }) {
  const pct = globalTotal ? Math.round((total / globalTotal) * 100) : 0
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-300 font-medium truncate mr-2">{name}</span>
        <span className="text-slate-500 tabular-nums shrink-0">
          {total} {total === 1 ? 'estudiante' : 'estudiantes'}
        </span>
      </div>
      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-violet-500 rounded-full transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-slate-600">
        <span>{activos} activos</span>
        <span>{pct}% del total</span>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user, isAdmin } = useAuth()
  const [stats, setStats]         = useState(null)
  const [myStudents, setMyStudents] = useState([])
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    if (isAdmin) {
      getStats().then(setStats).finally(() => setLoading(false))
    } else {
      getStudents()
        .then(data => { setMyStudents(data); setLoading(false) })
        .catch(() => setLoading(false))
    }
  }, [isAdmin])

  const today = new Date().toLocaleDateString('es-CO', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-violet-600/30 border-t-violet-500 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-5 md:space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-lg md:text-xl font-semibold text-white">
          Hola, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-slate-500 text-xs md:text-sm capitalize mt-0.5">{today}</p>
      </div>

      {/* Admin */}
      {isAdmin && stats && (
        <>
          {/* Stat cards — 1 col en xs, 2 en sm, 4 en lg */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            <StatCard
              icon={Users} label="Total estudiantes" value={stats.totalEstudiantes}
              color="bg-violet-600/15 text-violet-400"
            />
            <StatCard
              icon={UserCheck} label="Activos" value={stats.porEstado.ACTIVO}
              color="bg-emerald-500/15 text-emerald-400"
              sub={`${Math.round((stats.porEstado.ACTIVO / (stats.totalEstudiantes || 1)) * 100)}% del total`}
            />
            <StatCard
              icon={UserMinus} label="Inactivos" value={stats.porEstado.INACTIVO}
              color="bg-amber-500/15 text-amber-400"
            />
            <StatCard
              icon={UserX} label="Retirados" value={stats.porEstado.RETIRADO}
              color="bg-red-500/15 text-red-400"
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6">
            {/* Distribución por sede */}
            <div className="bg-slate-900 rounded-xl border border-slate-800 p-4 md:p-5">
              <div className="flex items-center gap-2 mb-5">
                <Building2 className="w-4 h-4 text-violet-400 shrink-0" />
                <h2 className="font-semibold text-slate-200 text-sm">Distribución por Sede</h2>
              </div>
              <div className="space-y-4 md:space-y-5">
                {stats.porSede.map(s => (
                  <SedeBar
                    key={s.sedeId}
                    name={s.sedeName}
                    total={s.total}
                    globalTotal={stats.totalEstudiantes}
                    activos={s.activos}
                  />
                ))}
              </div>
            </div>

            {/* Top programas */}
            <div className="bg-slate-900 rounded-xl border border-slate-800 p-4 md:p-5">
              <div className="flex items-center gap-2 mb-5">
                <TrendingUp className="w-4 h-4 text-violet-400 shrink-0" />
                <h2 className="font-semibold text-slate-200 text-sm">Programas más Populares</h2>
              </div>
              <div className="space-y-3">
                {stats.programasTop.length === 0 ? (
                  <p className="text-slate-600 text-sm">Sin datos aún</p>
                ) : stats.programasTop.map((p, i) => (
                  <div key={p.programa} className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-600 w-5 text-right shrink-0">#{i + 1}</span>
                    <div className="flex-1 flex items-center justify-between min-w-0 gap-2">
                      <span className="text-sm text-slate-300 truncate">{p.programa}</span>
                      <span className="text-sm font-semibold text-violet-400 tabular-nums shrink-0">{p.total}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Operador */}
      {!isAdmin && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
            {[
              { status: 'ACTIVO',   icon: UserCheck, color: 'bg-emerald-500/15 text-emerald-400' },
              { status: 'INACTIVO', icon: UserMinus, color: 'bg-amber-500/15 text-amber-400' },
              { status: 'RETIRADO', icon: UserX,     color: 'bg-red-500/15 text-red-400' },
            ].map(({ status, icon, color }) => (
              <StatCard
                key={status}
                icon={icon}
                label={status.charAt(0) + status.slice(1).toLowerCase() + 's'}
                value={myStudents.filter(s => s.status === status).length}
                color={color}
              />
            ))}
          </div>
          <div className="bg-slate-900 rounded-xl border border-slate-800 p-5">
            <p className="text-slate-500 text-sm">
              Gestionando <span className="text-violet-400 font-semibold">{myStudents.length}</span> estudiantes en tu sede.
            </p>
          </div>
        </>
      )}
    </div>
  )
}
