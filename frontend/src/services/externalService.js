import api from './api'

export const externalService = {
  getDirectory: () => api.get('/external/users').then((res) => res.data),
}
