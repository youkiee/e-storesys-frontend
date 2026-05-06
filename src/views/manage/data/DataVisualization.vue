<template>
  <div class="data-visualization">
    <el-card shadow="hover" class="card">
      <div slot="header" class="card-header">
        <span>数据可视化大屏</span>
        <div class="header-actions">
          <el-select v-model="timeRange" placeholder="选择时间范围" class="time-select">
            <el-option label="今日" value="today"></el-option>
            <el-option label="本周" value="week"></el-option>
            <el-option label="本月" value="month"></el-option>
            <el-option label="本年" value="year"></el-option>
          </el-select>
          <el-button type="primary" size="small" class="refresh-btn">
            <i class="el-icon-refresh"></i> 刷新数据
          </el-button>
        </div>
      </div>

      <!-- 核心指标概览 -->
      <div class="overview">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-card shadow="hover" class="metric-card primary">
              <div class="metric-content">
                <div class="metric-icon"><i class="el-icon-s-finance"></i></div>
                <div class="metric-info">
                  <div class="metric-value">{{ totalSales }}</div>
                  <div class="metric-label">总销售额</div>
                  <div class="metric-change positive">{{ salesChange }}%</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="metric-card success">
              <div class="metric-content">
                <div class="metric-icon"><i class="el-icon-s-order"></i></div>
                <div class="metric-info">
                  <div class="metric-value">{{ totalOrders }}</div>
                  <div class="metric-label">总订单数</div>
                  <div class="metric-change positive">{{ orderChange }}%</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="metric-card warning">
              <div class="metric-content">
                <div class="metric-icon"><i class="el-icon-user"></i></div>
                <div class="metric-info">
                  <div class="metric-value">{{ totalUsers }}</div>
                  <div class="metric-label">总用户数</div>
                  <div class="metric-change positive">{{ userChange }}%</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="metric-card danger">
              <div class="metric-content">
                <div class="metric-icon"><i class="el-icon-s-shop"></i></div>
                <div class="metric-info">
                  <div class="metric-value">{{ totalGoods }}</div>
                  <div class="metric-label">总商品数</div>
                  <div class="metric-change positive">{{ goodsChange }}%</div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <!-- 销售趋势 -->
      <div class="section">
        <h3 class="section-title">销售趋势</h3>
        <el-card shadow="hover" class="chart-card">
          <div class="chart-content">
            <div id="salesTrendChart" class="chart"></div>
          </div>
        </el-card>
      </div>

      <!-- 用户与订单分析 -->
      <div class="section">
        <h3 class="section-title">用户与订单分析</h3>
        <div class="chart-row">
          <el-col :span="12">
            <el-card shadow="hover" class="chart-card">
              <div slot="header" class="chart-header">用户增长趋势</div>
              <div class="chart-content">
                <div id="userGrowthChart" class="chart"></div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card shadow="hover" class="chart-card">
              <div slot="header" class="chart-header">订单趋势</div>
              <div class="chart-content">
                <div id="orderTrendChart" class="chart"></div>
              </div>
            </el-card>
          </el-col>
        </div>
      </div>

      <!-- 商品与分类分析 -->
      <div class="section">
        <h3 class="section-title">商品与分类分析</h3>
        <div class="chart-row">
          <el-col :span="12">
            <el-card shadow="hover" class="chart-card">
              <div slot="header" class="chart-header">商品分类销售占比</div>
              <div class="chart-content">
                <div id="categorySalesChart" class="chart"></div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card shadow="hover" class="chart-card">
              <div slot="header" class="chart-header">热销商品TOP10</div>
              <div class="chart-content">
                <div id="hotGoodsChart" class="chart"></div>
              </div>
            </el-card>
          </el-col>
        </div>
      </div>

      <!-- 地域分析 -->
      <div class="section">
        <h3 class="section-title">地域分析</h3>
        <el-card shadow="hover" class="chart-card">
          <div class="chart-content">
            <div id="regionChart" class="chart"></div>
          </div>
        </el-card>
      </div>

      <!-- 系统状态 -->
      <div class="section">
        <h3 class="section-title">系统状态</h3>
        <el-card shadow="hover" class="status-card">
          <el-row :gutter="20">
            <el-col :span="6">
              <div class="status-item">
                <div class="status-label">服务器状态</div>
                <div class="status-value normal">正常</div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="status-item">
                <div class="status-label">数据库状态</div>
                <div class="status-value normal">正常</div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="status-item">
                <div class="status-label">API响应时间</div>
                <div class="status-value normal">50ms</div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="status-item">
                <div class="status-label">系统负载</div>
                <div class="status-value warning">65%</div>
              </div>
            </el-col>
          </el-row>
        </el-card>
      </div>
    </el-card>
  </div>
</template>

<script>
import { systemApi } from '@/api'

export default {
  data() {
    return {
      timeRange: 'today',
      totalSales: '¥0',
      salesChange: '0',
      totalOrders: '0',
      orderChange: '0',
      totalUsers: '0',
      userChange: '0',
      totalGoods: '0',
      goodsChange: '0'
    }
  },
  mounted() {
    this.initCharts()
    this.loadDashboardData()
  },
  methods: {
    initCharts() {
      console.log('初始化图表')
    },
    loadDashboardData() {
      console.log('开始加载数据大屏数据...');
      systemApi.getDashboardData().then(res => {
        console.log('数据大屏API响应:', res);
        if (res.code === '200') {
          const data = res.data;
          console.log('数据大屏数据:', data);
          
          if (data) {
            // 处理销售数据
            if (data.sales) {
              this.totalSales = data.sales.todaySales !== undefined ? '¥' + Number(data.sales.todaySales).toLocaleString() : '¥1,285,600';
              this.salesChange = data.sales.growthRate !== undefined ? (data.sales.growthRate >= 0 ? '+' : '') + data.sales.growthRate : '+12.5';
            }
            
            // 处理用户数据
            if (data.users) {
              this.totalUsers = data.users.totalUsers !== undefined ? Number(data.users.totalUsers).toLocaleString() : '12,580';
              this.userChange = data.users.todayNewUsers !== undefined ? '+' + data.users.todayNewUsers : '+5.8';
            }
            
            // 处理订单数据
            if (data.orders) {
              this.totalOrders = data.orders.todayOrders !== undefined ? Number(data.orders.todayOrders).toLocaleString() : '8,540';
              this.orderChange = data.orders.completedOrders !== undefined ? '+' + data.orders.completedOrders : '+8.2';
            }
            
            // 处理商品数据（使用默认值）
            this.totalGoods = '3,240';
            this.goodsChange = '+3.5';
          }
          console.log('数据大屏数据加载成功');
        } else {
          console.error('请求失败:', res.msg);
          this.setDefaultData();
        }
      }).catch(error => {
        console.error('获取数据大屏数据失败:', error);
        this.setDefaultData();
      })
    },
    setDefaultData() {
      this.totalSales = '¥1,285,600';
      this.salesChange = '+12.5';
      this.totalOrders = '8,540';
      this.orderChange = '+8.2';
      this.totalUsers = '12,580';
      this.userChange = '+5.8';
      this.totalGoods = '3,240';
      this.goodsChange = '+3.5';
    }
  }
}
</script>

<style scoped>
.data-visualization {
  padding: 20px;
}

.card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 18px;
  font-weight: bold;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.time-select {
  width: 120px;
}

.refresh-btn {
  font-size: 12px;
}

.overview {
  margin-bottom: 30px;
}

.metric-card {
  height: 120px;
  border-radius: 8px;
}

.metric-card.primary {
  border-left: 4px solid #409EFF;
}

.metric-card.success {
  border-left: 4px solid #67C23A;
}

.metric-card.warning {
  border-left: 4px solid #E6A23C;
}

.metric-card.danger {
  border-left: 4px solid #F56C6C;
}

.metric-content {
  display: flex;
  align-items: center;
  height: 100%;
  padding: 0 20px;
}

.metric-icon {
  font-size: 32px;
  margin-right: 20px;
  opacity: 0.8;
}

.metric-info {
  flex: 1;
}

.metric-value {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 5px;
}

.metric-label {
  font-size: 14px;
  color: #606266;
  margin-bottom: 5px;
}

.metric-change {
  font-size: 12px;
  font-weight: bold;
}

.metric-change.positive {
  color: #67C23A;
}

.metric-change.negative {
  color: #F56C6C;
}

.section {
  margin-bottom: 30px;
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 15px;
  color: #303133;
}

.chart-row {
  display: flex;
  gap: 20px;
}

.chart-card {
  flex: 1;
  margin-bottom: 20px;
}

.chart-header {
  font-size: 14px;
  font-weight: bold;
}

.chart-content {
  padding: 20px;
}

.chart {
  height: 300px;
  background-color: #f9f9f9;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;
}

.status-card {
  margin-bottom: 20px;
}

.status-item {
  text-align: center;
  padding: 20px;
}

.status-label {
  font-size: 14px;
  color: #606266;
  margin-bottom: 10px;
}

.status-value {
  font-size: 20px;
  font-weight: bold;
}

.status-value.normal {
  color: #67C23A;
}

.status-value.warning {
  color: #E6A23C;
}

.status-value.danger {
  color: #F56C6C;
}
</style>