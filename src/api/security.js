import request from '@/utils/request'

export default {
  getSecurityConfig() {
    return request.get('/api/security/config')
  },

  updateSecurityConfig(data) {
    return request.put('/api/security/config', data)
  },

  getOperationLogs(params) {
    return request.get('/api/security/logs/operation', { params })
  },

  getExceptionLogs(params) {
    return request.get('/api/security/logs/exception', { params })
  }
}
