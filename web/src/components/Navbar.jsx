import { useNavigate } from 'react-router-dom'
import { LogOut, User, Menu } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth()
  const toast    = useToast()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    toast.info('Sesión cerrada')
    navigate('/login')
  }

  const roleLabel = { ADMIN: 'Administrador', OPERADOR: 'Operador' }

  return (
    <header className="h-14 flex items-center justify-between px-4 md:px-6 bg-slate-900 border-b border-slate-800 shrink-0 gap-3">
      {/* Hamburger — solo mobile */}
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors shrink-0"
        aria-label="Abrir menú"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Spacer en desktop */}
      <div className="hidden lg:block flex-1" />

      {/* Right side */}
      <div className="flex items-center gap-2 md:gap-4 ml-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-violet-600/20 border border-violet-500/30 flex items-center justify-center shrink-0">
            <User className="w-4 h-4 text-violet-400" />
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-slate-200 leading-tight truncate max-w-36">{user?.name}</p>
            <p className="text-xs text-slate-500">{roleLabel[user?.role] ?? user?.role}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-red-400 transition-colors px-2.5 py-1.5 rounded-lg hover:bg-red-500/10"
          aria-label="Cerrar sesión"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">Salir</span>
        </button>
      </div>
    </header>
  )
}
