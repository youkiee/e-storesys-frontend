import request from '@/utils/request'

export default {
  getDataWarehouseStatus() {
    return request.get('/api/data/warehouse/status')
  },

  getCollectionTasks(params) {
    return request.get('/api/data/collection/tasks', { params })
  },

  createCollectionTask(data) {
    return request.post('/api/data/collection/task', data)
  },

  triggerCollectionTask(id) {
    return request.post(`/api/data/collection/task/${id}/trigger`)
  },

  getEtlLogs(processId) {
    return request.get(`/api/data/etl/logs/${processId}`)
  },

  createEtlProcess(data) {
    return request.post('/api/data/etl/process', data)
  }
}
