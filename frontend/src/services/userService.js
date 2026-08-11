import api from './api'

export const userService = {
  list: () => api.get('/users').then((res) => res.data),
  create: (payload) => api.post('/users', payload).then((res) => res.data),
  updateRole: (id, role) => api.patch(`/users/${id}/role`, { role }).then((res) => res.data),
}
