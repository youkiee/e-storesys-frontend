import request from '@/utils/request'

export default {
  getSystemConfig() {
    return request.get('/api/system/config')
  },

  updateSystemConfig(data) {
    return request.put('/api/system/config', data)
  },

  getServerStatus() {
    return request.get('/api/system/server/status')
  },

  getDashboardData() {
    return request.get('/api/system/dashboard')
  },

  getSalesStatistics(params) {
    return request.get('/api/system/statistics/sales', { params })
  },

  getUserStatistics(params) {
    return request.get('/api/system/statistics/users', { params })
  },

  getOrderStatistics(params) {
    return request.get('/api/system/statistics/orders', { params })
  }
}
