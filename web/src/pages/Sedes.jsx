import { useState, useEffect, useCallback } from 'react'
import { Plus, RefreshCw } from 'lucide-react'
import SedeTable from '../components/SedeTable'
import Modal from '../components/Modal'
import { useToast } from '../context/ToastContext'
import { getSedes, createSede, updateSede, deleteSede } from '../services/sedeService'

const empty = { name: '', city: '', address: '', isActive: true }

function SedeForm({ initial, onSubmit, loading }) {
  const [form, setForm] = useState(initial ?? empty)
  const [errors, setErrors] = useState({})

  const set = (field) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm(f => ({ ...f, [field]: val }))
    setErrors(prev => ({ ...prev, [field]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.name.trim())    errs.name    = 'Requerido'
    if (!form.city.trim())    errs.city    = 'Requerido'
    if (!form.address.trim()) errs.address = 'Requerido'
    if (Object.keys(errs).length) { setErrors(errs); return }
    await onSubmit(form)
  }

  const input = (err) =>
    `w-full bg-slate-800 border ${err ? 'border-red-500/60' : 'border-slate-700'} text-slate-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-colors placeholder:text-slate-600`

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1.5">Nombre</label>
        <input className={input(errors.name)} value={form.name} onChange={set('name')} placeholder="Sede Centro" />
        {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">Ciudad</label>
          <input className={input(errors.city)} value={form.city} onChange={set('city')} placeholder="Bogotá" />
          {errors.city && <p className="text-xs text-red-400 mt-1">{errors.city}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">Estado</label>
          <label className="flex items-center gap-2 cursor-pointer mt-2">
            <input
              type="checkbox"
              className="w-4 h-4 rounded accent-violet-500"
              checked={form.isActive}
              onChange={set('isActive')}
            />
            <span className="text-sm text-slate-300">Sede activa</span>
          </label>
        </div>
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1.5">Dirección</label>
        <input className={input(errors.address)} value={form.address} onChange={set('address')} placeholder="Calle 72 #10-07" />
        {errors.address && <p className="text-xs text-red-400 mt-1">{errors.address}</p>}
      </div>
      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
        >
          {loading ? 'Guardando...' : (initial ? 'Actualizar' : 'Crear Sede')}
        </button>
      </div>
    </form>
  )
}

export default function Sedes() {
  const toast = useToast()
  const [sedes, setSedes]       = useState([])
  const [loading, setLoading]   = useState(true)
  const [saving, setSaving]     = useState(false)
  const [showCreate, setShowCreate]     = useState(false)
  const [editTarget, setEditTarget]     = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const fetchSedes = useCallback(async () => {
    setLoading(true)
    try { setSedes(await getSedes()) }
    catch { toast.error('Error al cargar las sedes') }
    finally { setLoading(false) }
  }, [toast])

  useEffect(() => { fetchSedes() }, [fetchSedes])

  const handleCreate = async (form) => {
    setSaving(true)
    try {
      const created = await createSede(form)
      setSedes(prev => [...prev, created])
      setShowCreate(false)
      toast.success('Sede creada exitosamente')
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Error al crear')
    } finally { setSaving(false) }
  }

  const handleUpdate = async (form) => {
    setSaving(true)
    try {
      const updated = await updateSede(editTarget.id, form)
      setSedes(prev => prev.map(s => s.id === updated.id ? updated : s))
      setEditTarget(null)
      toast.success('Sede actualizada')
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Error al actualizar')
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setSaving(true)
    try {
      await deleteSede(deleteTarget.id)
      setSedes(prev => prev.filter(s => s.id !== deleteTarget.id))
      setDeleteTarget(null)
      toast.success('Sede eliminada')
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Error al eliminar')
    } finally { setSaving(false) }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white">Sedes</h1>
          <p className="text-slate-500 text-sm mt-0.5">{loading ? 'Cargando...' : `${sedes.length} sedes`}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchSedes} disabled={loading} className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors disabled:opacity-40">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            Nueva Sede
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-7 h-7 border-2 border-violet-600/30 border-t-violet-500 rounded-full animate-spin" />
        </div>
      ) : (
        <SedeTable sedes={sedes} onEdit={setEditTarget} onDelete={setDeleteTarget} />
      )}

      {showCreate && (
        <Modal title="Nueva Sede" onClose={() => setShowCreate(false)}>
          <SedeForm onSubmit={handleCreate} loading={saving} />
        </Modal>
      )}
      {editTarget && (
        <Modal title="Editar Sede" onClose={() => setEditTarget(null)}>
          <SedeForm initial={editTarget} onSubmit={handleUpdate} loading={saving} />
        </Modal>
      )}
      {deleteTarget && (
        <Modal title="Confirmar eliminación" onClose={() => setDeleteTarget(null)} size="sm">
          <div className="space-y-4">
            <p className="text-slate-400 text-sm">
              ¿Eliminar la sede <span className="text-slate-200 font-medium">{deleteTarget.name}</span>?
              Solo es posible si no tiene estudiantes activos.
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeleteTarget(null)} className="px-4 py-2 text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors">
                Cancelar
              </button>
              <button onClick={handleDelete} disabled={saving} className="px-4 py-2 text-sm bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-medium rounded-lg transition-colors">
                {saving ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
