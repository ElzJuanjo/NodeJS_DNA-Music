import api from './api'

export const getSedes    = ()         => api.get('/sedes').then(r => r.data)
export const createSede  = (data)     => api.post('/sedes', data).then(r => r.data)
export const updateSede  = (id, data) => api.put(`/sedes/${id}`, data).then(r => r.data)
export const deleteSede  = (id)       => api.delete(`/sedes/${id}`)
