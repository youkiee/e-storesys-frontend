import request from '@/utils/request'

export default {
  getUserProfile(userId) {
    return request.get(`/api/profile/${userId}`)
  },

  updateUserProfile(userId, data) {
    return request.put(`/api/profile/${userId}`, data)
  },

  buildUserProfile(userId) {
    return request.post(`/api/profile/${userId}/build`)
  },

  getUserSegmentation() {
    return request.get('/api/system/dashboard')
  },

  getAssociationRules(params) {
    return request.get('/api/data/mining/association', { params })
  }
}
