import request from '@/utils/request'

export default {
  createMarketingStrategy(data) {
    return request.post('/api/marketing/strategy', data)
  },

  getMarketingStrategies(params) {
    return request.get('/api/system/dashboard', { params })
  },

  getTargetedMarketingStrategy(userId) {
    return request.get('/api/system/dashboard')
  },

  getGoodsRecommendation(userId, params) {
    return request.get('/api/system/dashboard', { params })
  },

  sendMarketingNotification(data) {
    return request.post('/api/marketing/notification', data)
  }
}
