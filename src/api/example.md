# API使用示例

本文档展示如何在前端页面中使用封装好的API。

## 导入API

```javascript
import { dataWarehouseApi, userProfileApi, securityApi, marketingApi, riskApi, systemApi } from '@/api'
```

## 数据仓库模块示例

### 获取数据仓库状态

```javascript
dataWarehouseApi.getDataWarehouseStatus().then(res => {
  if (res.code === '200') {
    console.log('数据仓库状态:', res.data)
  }
})
```

### 获取采集任务列表

```javascript
dataWarehouseApi.getCollectionTasks({ page: 1, size: 10 }).then(res => {
  if (res.code === '200') {
    console.log('采集任务列表:', res.data)
  }
})
```

## 用户画像模块示例

### 获取用户画像

```javascript
userProfileApi.getUserProfile(userId).then(res => {
  if (res.code === '200') {
    console.log('用户画像:', res.data)
  }
})
```

### 获取用户细分结果

```javascript
userProfileApi.getUserSegmentation().then(res => {
  if (res.code === '200') {
    console.log('用户细分结果:', res.data)
  }
})
```

## 数据安全模块示例

### 获取安全配置

```javascript
securityApi.getSecurityConfig().then(res => {
  if (res.code === '200') {
    console.log('安全配置:', res.data)
  }
})
```

### 获取操作日志

```javascript
securityApi.getOperationLogs({ page: 1, size: 10 }).then(res => {
  if (res.code === '200') {
    console.log('操作日志:', res.data)
  }
})
```

## 精准营销模块示例

### 获取商品推荐

```javascript
marketingApi.getGoodsRecommendation(userId, { limit: 10 }).then(res => {
  if (res.code === '200') {
    console.log('商品推荐:', res.data)
  }
})
```

### 获取营销策略列表

```javascript
marketingApi.getMarketingStrategies({ page: 1, size: 10 }).then(res => {
  if (res.code === '200') {
    console.log('营销策略列表:', res.data)
  }
})
```

## 风险识别模块示例

### 评估交易风险

```javascript
riskApi.assessTransactionRisk({
  orderId: 1,
  userId: 1,
  amount: 1000.0,
  paymentMethod: 'alipay'
}).then(res => {
  if (res.code === '200') {
    console.log('风险评估结果:', res.data)
  }
})
```

### 获取风险预警列表

```javascript
riskApi.getRiskAlerts({ page: 1, size: 10 }).then(res => {
  if (res.code === '200') {
    console.log('风险预警列表:', res.data)
  }
})
```

## 系统管理模块示例

### 获取系统配置

```javascript
systemApi.getSystemConfig().then(res => {
  if (res.code === '200') {
    console.log('系统配置:', res.data)
  }
})
```

### 获取数据大屏数据

```javascript
systemApi.getDashboardData().then(res => {
  if (res.code === '200') {
    console.log('数据大屏数据:', res.data)
  }
})
```

## 错误处理

所有API调用都应该包含错误处理：

```javascript
dataWarehouseApi.getDataWarehouseStatus().then(res => {
  if (res.code === '200') {
    // 处理成功响应
    console.log('数据:', res.data)
  } else {
    // 处理业务错误
    this.$message.error(res.message || '操作失败')
  }
}).catch(error => {
  // 处理网络错误
  console.error('API调用失败:', error)
  this.$message.error('网络错误，请检查网络连接')
})
```

## 在Vue组件中使用

```vue
<template>
  <div>
    <el-button @click="loadData">加载数据</el-button>
    <div v-if="data">{{ data }}</div>
  </div>
</template>

<script>
import { dataWarehouseApi } from '@/api'

export default {
  data() {
    return {
      data: null
    }
  },
  methods: {
    loadData() {
      dataWarehouseApi.getDataWarehouseStatus().then(res => {
        if (res.code === '200') {
          this.data = res.data
        }
      }).catch(error => {
        console.error('加载数据失败:', error)
      })
    }
  },
  created() {
    this.loadData()
  }
}
</script>
```
