import axios from 'axios'

// Vite forwards /api requests to the Express backend on port 5000.
const api = axios.create({
  baseURL: '/api',
  timeout: 15000
})

export const getStudents = () => api.get('/users')
export const getStudent = (id) => api.get(`/users/${id}`)

export const createStudent = (formData) =>
  api.post('/users', formData)

export const updateStudent = (id, formData) =>
  api.put(`/users/${id}`, formData)

export const deleteStudent = (id) =>
  api.delete(`/users/${id}`, {
    // The supplied backend checkRole middleware currently expects this body.
    // This is only a demo role check, not secure authentication.
    data: { role: 'admin' }
  })

export function getErrorMessage(error) {
  return error.response?.data?.message ||
    error.response?.data?.error ||
    error.message ||
    'Something went wrong. Please try again.'
}

export default api