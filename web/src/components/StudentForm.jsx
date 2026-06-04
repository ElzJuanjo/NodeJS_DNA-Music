import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getSedes } from '../services/sedeService'

const STATUS_OPTIONS = [
  { value: 'ACTIVO',   label: 'Activo' },
  { value: 'INACTIVO', label: 'Inactivo' },
  { value: 'RETIRADO', label: 'Retirado' },
]

const emptyForm = {
  fullName: '', email: '', phone: '', documentId: '',
  sedeId: '', program: '', status: 'ACTIVO',
}

export default function StudentForm({ initial, onSubmit, loading }) {
  const { user, isAdmin } = useAuth()
  const [form, setForm]   = useState(initial ?? emptyForm)
  const [sedes, setSedes] = useState([])
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (isAdmin) getSedes().then(setSedes).catch(() => {})
    if (!initial && !isAdmin && user?.sedeId) {
      setForm(f => ({ ...f, sedeId: user.sedeId }))
    }
  }, [isAdmin, user, initial])

  useEffect(() => {
    if (initial) setForm(initial)
  }, [initial])

  const set = (field) => (e) => {
    setForm(f => ({ ...f, [field]: e.target.value }))
    setErrors(prev => ({ ...prev, [field]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.fullName.trim())   errs.fullName   = 'Campo requerido'
    if (!form.email.trim())      errs.email      = 'Campo requerido'
    if (!form.phone.trim())      errs.phone      = 'Campo requerido'
    if (!form.documentId.trim()) errs.documentId = 'Campo requerido'
    if (isAdmin && !form.sedeId) errs.sedeId     = 'Selecciona una sede'
    if (!form.program.trim())    errs.program    = 'Campo requerido'

    if (Object.keys(errs).length) { setErrors(errs); return }

    try {
      await onSubmit(form)
    } catch (err) {
      const apiErrors = err.response?.data?.errors ?? []
      if (apiErrors.length) {
        const mapped = {}
        apiErrors.forEach(msg => {
          const field = msg.split(':')[0]?.trim()
          mapped[field] = msg
        })
        setErrors(mapped)
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* 1 columna en mobile, 2 en sm+ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

        <Field label="Nombre completo" error={errors.fullName} full>
          <input
            className={inp(errors.fullName)}
            value={form.fullName}
            onChange={set('fullName')}
            placeholder="Carlos Andres Restrepo"
            autoComplete="off"
          />
        </Field>

        <Field label="Correo electrónico" error={errors.email}>
          <input
            type="email"
            className={inp(errors.email)}
            value={form.email}
            onChange={set('email')}
            placeholder="correo@ejemplo.com"
            autoComplete="off"
          />
        </Field>

        <Field label="Teléfono" error={errors.phone}>
          <input
            className={inp(errors.phone)}
            value={form.phone}
            onChange={set('phone')}
            placeholder="3001234567"
            inputMode="tel"
          />
        </Field>

        <Field label="Número de documento" error={errors.documentId}>
          <input
            className={inp(errors.documentId)}
            value={form.documentId}
            onChange={set('documentId')}
            placeholder="1010101010"
            inputMode="numeric"
          />
        </Field>

        {isAdmin && (
          <Field label="Sede" error={errors.sedeId}>
            <select className={inp(errors.sedeId)} value={form.sedeId} onChange={set('sedeId')}>
              <option value="">Seleccionar sede...</option>
              {sedes.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </Field>
        )}

        <Field label="Programa" error={errors.program} full={!isAdmin}>
          <input
            className={inp(errors.program)}
            value={form.program}
            onChange={set('program')}
            placeholder="Guitarra Clasica"
          />
        </Field>

        <Field label="Estado" error={errors.status}>
          <select className={inp(errors.status)} value={form.status} onChange={set('status')}>
            {STATUS_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </Field>

      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto px-6 py-2.5 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl transition-colors"
        >
          {loading
            ? 'Guardando...'
            : initial ? 'Actualizar estudiante' : 'Crear estudiante'}
        </button>
      </div>
    </form>
  )
}

function Field({ label, error, children, full }) {
  return (
    <div className={full ? 'sm:col-span-2' : ''}>
      <label className="block text-xs font-medium text-slate-400 mb-1.5">{label}</label>
      {children}
      {error && (
        <p className="text-xs text-red-400 mt-1 flex items-center gap-1">
          <span className="inline-block w-1 h-1 rounded-full bg-red-400 shrink-0" />
          {error}
        </p>
      )}
    </div>
  )
}

const inp = (error) =>
  `w-full bg-slate-800 border ${
    error ? 'border-red-500/60 focus:ring-red-500/30' : 'border-slate-700 focus:ring-violet-500/50'
  } text-slate-200 text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:border-violet-500 transition-colors placeholder:text-slate-600`
