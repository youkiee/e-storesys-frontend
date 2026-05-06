import request from '@/utils/request'

export default {
  getBrowseHistory(userId) {
    return request.get(`/api/behavior/browse/history/${userId}`)
  },

  getFavoriteList(userId) {
    return request.get(`/api/behavior/favorite/${userId}`)
  },

  getSearchHistory(userId) {
    return request.get(`/api/behavior/search/history/${userId}`)
  }
}
