import { useState, useEffect, useCallback } from 'react'
import { Plus, RefreshCw } from 'lucide-react'
import StudentTable from '../components/StudentTable'
import StudentForm from '../components/StudentForm'
import Modal from '../components/Modal'
import { useToast } from '../context/ToastContext'
import { getStudents, createStudent, updateStudent, deleteStudent } from '../services/studentService'
import { getSedes } from '../services/sedeService'

export default function Students() {
  const toast = useToast()

  const [students, setStudents] = useState([])
  const [sedes, setSedes]       = useState([])
  const [loading, setLoading]   = useState(true)
  const [saving, setSaving]     = useState(false)

  const [showCreate, setShowCreate]     = useState(false)
  const [editTarget, setEditTarget]     = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const fetchAll = useCallback(async () => {
    setLoading(true)
    try {
      const [s, se] = await Promise.all([getStudents(), getSedes()])
      setStudents(s)
      setSedes(se)
    } catch {
      toast.error('Error al cargar los datos')
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => { fetchAll() }, [fetchAll])

  const handleCreate = async (form) => {
    setSaving(true)
    try {
      const created = await createStudent(form)
      setStudents(prev => [...prev, created])
      setShowCreate(false)
      toast.success('Estudiante creado exitosamente')
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Error al crear el estudiante')
      throw err
    } finally {
      setSaving(false)
    }
  }

  const handleUpdate = async (form) => {
    setSaving(true)
    try {
      const { sedeId: _sedeId, ...rest } = form
      const updated = await updateStudent(editTarget.id, rest)
      setStudents(prev => prev.map(s => s.id === updated.id ? updated : s))
      setEditTarget(null)
      toast.success('Estudiante actualizado')
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Error al actualizar')
      throw err
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setSaving(true)
    try {
      await deleteStudent(deleteTarget.id)
      setStudents(prev => prev.filter(s => s.id !== deleteTarget.id))
      setDeleteTarget(null)
      toast.success('Estudiante eliminado')
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'No se puede eliminar')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4 md:space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-lg md:text-xl font-semibold text-white">Estudiantes</h1>
          <p className="text-slate-500 text-xs md:text-sm mt-0.5">
            {loading ? 'Cargando...' : `${students.length} registros`}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={fetchAll}
            disabled={loading}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors disabled:opacity-40"
            aria-label="Actualizar lista"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1.5 px-3 md:px-4 py-2 bg-violet-600 hover:bg-violet-500 active:bg-violet-700 text-white text-sm font-medium rounded-xl transition-colors"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Nuevo</span>
            <span className="hidden md:inline"> Estudiante</span>
          </button>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-7 h-7 border-2 border-violet-600/30 border-t-violet-500 rounded-full animate-spin" />
        </div>
      ) : (
        <StudentTable
          students={students}
          sedes={sedes}
          onEdit={setEditTarget}
          onDelete={setDeleteTarget}
        />
      )}

      {showCreate && (
        <Modal title="Nuevo Estudiante" onClose={() => setShowCreate(false)} size="lg">
          <StudentForm onSubmit={handleCreate} loading={saving} />
        </Modal>
      )}

      {editTarget && (
        <Modal title="Editar Estudiante" onClose={() => setEditTarget(null)} size="lg">
          <StudentForm initial={editTarget} onSubmit={handleUpdate} loading={saving} />
        </Modal>
      )}

      {deleteTarget && (
        <Modal title="Confirmar eliminacion" onClose={() => setDeleteTarget(null)} size="sm">
          <div className="space-y-5">
            <p className="text-slate-400 text-sm leading-relaxed">
              Esto eliminara a{' '}
              <span className="text-slate-200 font-semibold">{deleteTarget.fullName}</span>{' '}
              del sistema. Esta accion no se puede deshacer.
            </p>
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2.5 text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-xl transition-colors text-center"
              >
                Cancelar
              </button>
              <button
                onClick={handleDelete}
                disabled={saving}
                className="px-4 py-2.5 text-sm bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors text-center"
              >
                {saving ? 'Eliminando...' : 'Eliminar definitivamente'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
