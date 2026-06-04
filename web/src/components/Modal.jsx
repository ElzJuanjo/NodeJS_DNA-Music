import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

export default function Modal({ title, onClose, children, size = 'md' }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    // Bloquear scroll del body mientras el modal esté abierto
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handler)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const sizes = { sm: 'sm:max-w-md', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl' }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center animate-fade-in"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

      {/* Panel — bottom sheet en mobile, centrado en sm+ */}
      <div
        className={[
          'relative w-full bg-slate-900 shadow-2xl animate-slide-up',
          // Mobile: full width, border-radius arriba, pegado abajo
          'rounded-t-2xl border-t border-x border-slate-700',
          // sm+: centrado con max-width, border completo, rounded completo
          `sm:rounded-2xl sm:border ${sizes[size]} sm:mx-4`,
        ].join(' ')}
      >
        {/* Handle bar — solo mobile */}
        <div className="flex justify-center pt-3 sm:hidden">
          <div className="w-10 h-1 rounded-full bg-slate-700" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <h2 className="text-base font-semibold text-slate-100">{title}</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body — scrollable si el contenido es muy largo */}
        <div className="px-5 py-5 overflow-y-auto max-h-[70vh] sm:max-h-[80vh]">
          {children}
        </div>
      </div>
    </div>,
    document.body
  )
}
