import api from './api'

export const getStudents   = ()         => api.get('/estudiantes').then(r => r.data)
export const getStudentById = (id)      => api.get(`/estudiantes/${id}`).then(r => r.data)
export const createStudent = (data)     => api.post('/estudiantes', data).then(r => r.data)
export const updateStudent = (id, data) => api.put(`/estudiantes/${id}`, data).then(r => r.data)
export const deleteStudent = (id)       => api.delete(`/estudiantes/${id}`)
