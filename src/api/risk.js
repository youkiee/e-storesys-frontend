import request from '@/utils/request'

export default {
  assessOrderRisk(orderId) {
    return request.get(`/api/risk/assess/${orderId}`)
  },

  detectFraudOrder(orderId) {
    return request.get(`/api/risk/fraud/detect/${orderId}`)
  },

  getFraudStatistics() {
    return request.get('/api/risk/fraud/statistics')
  },

  getRiskAlerts(params) {
    return request.get('/api/risk/alerts', { params })
  }
}
