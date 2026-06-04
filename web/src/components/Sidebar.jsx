import { NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, Users, Building2, BarChart3, Music2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useEffect } from 'react'

const navItems = [
  { to: '/dashboard',   icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/estudiantes', icon: Users,            label: 'Estudiantes' },
  { to: '/sedes',       icon: Building2,        label: 'Sedes',         adminOnly: true },
  { to: '/stats',       icon: BarChart3,         label: 'Estadísticas', adminOnly: true },
]

export default function Sidebar({ open, onClose }) {
  const { isAdmin } = useAuth()
  const { pathname } = useLocation()
  const items = navItems.filter(item => !item.adminOnly || isAdmin)

  // Cerrar sidebar en mobile al cambiar de ruta
  useEffect(() => { onClose() }, [pathname, onClose])

  return (
    <aside
      className={[
        // Base
        'flex flex-col bg-slate-900 border-r border-slate-800 shrink-0 w-64',
        // Mobile: posición fija, deslizable
        'fixed inset-y-0 left-0 z-30 transition-transform duration-200 ease-in-out',
        open ? 'translate-x-0' : '-translate-x-full',
        // Desktop: posición estática, siempre visible
        'lg:static lg:translate-x-0 lg:z-auto',
      ].join(' ')}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-800 shrink-0">
        <div className="w-9 h-9 rounded-xl bg-violet-600 flex items-center justify-center shrink-0">
          <Music2 className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="font-bold text-white text-sm leading-tight">DNA Music</p>
          <p className="text-xs text-slate-500">Gestión Académica</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {items.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              [
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-violet-600/15 text-violet-400 border border-violet-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-transparent',
              ].join(' ')
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-slate-800 shrink-0">
        <p className="text-xs text-slate-600 text-center">v1.0.0 &middot; DNA Inversiones SAS</p>
      </div>
    </aside>
  )
}
