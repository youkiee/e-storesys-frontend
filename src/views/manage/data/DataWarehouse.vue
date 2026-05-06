<template>
  <div class="data-warehouse">
    <el-card shadow="hover" class="card">
      <div slot="header" class="card-header">
        <span>数据仓库监控</span>
        <el-button type="primary" size="small" @click="refreshData">
          <i class="el-icon-refresh"></i> 刷新数据
        </el-button>
      </div>

      <!-- 数据仓库概览 -->
      <div class="section">
        <h3 class="section-title">数据仓库概览</h3>
        <el-row :gutter="20">
          <el-col :span="6">
            <el-card shadow="hover" class="metric-card primary">
              <div class="metric-content">
                <div class="metric-icon"><i class="el-icon-s-data"></i></div>
                <div class="metric-info">
                  <div class="metric-value">{{ totalDataSize }}</div>
                  <div class="metric-label">总数据量</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="metric-card success">
              <div class="metric-content">
                <div class="metric-icon"><i class="el-icon-time"></i></div>
                <div class="metric-info">
                  <div class="metric-value">{{ avgProcessTime }}</div>
                  <div class="metric-label">平均处理时间</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="metric-card warning">
              <div class="metric-content">
                <div class="metric-icon"><i class="el-icon-check"></i></div>
                <div class="metric-info">
                  <div class="metric-value">{{ dataQuality }}</div>
                  <div class="metric-label">数据质量评分</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="metric-card danger">
              <div class="metric-content">
                <div class="metric-icon"><i class="el-icon-document"></i></div>
                <div class="metric-info">
                  <div class="metric-value">{{ tableCount }}</div>
                  <div class="metric-label">表数量</div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <!-- 数据仓库各层数据量 -->
      <div class="section">
        <h3 class="section-title">数据仓库各层数据量</h3>
        <el-card shadow="hover" class="layer-card">
          <div class="chart-content">
            <div id="layerDataChart" class="chart"></div>
          </div>
          <el-table :data="layerData" style="width: 100%" class="layer-table">
            <el-table-column prop="layer" label="数据层" width="120"></el-table-column>
            <el-table-column prop="description" label="描述"></el-table-column>
            <el-table-column prop="dataSize" label="数据量" width="150"></el-table-column>
            <el-table-column prop="tableCount" label="表数量" width="100"></el-table-column>
            <el-table-column prop="updateTime" label="更新时间" width="180"></el-table-column>
          </el-table>
        </el-card>
      </div>

      <!-- 数据处理时间统计 -->
      <div class="section">
        <h3 class="section-title">数据处理时间统计</h3>
        <el-card shadow="hover" class="time-card">
          <div class="chart-content">
            <div id="processTimeChart" class="chart"></div>
          </div>
        </el-card>
      </div>

      <!-- 数据质量指标 -->
      <div class="section">
        <h3 class="section-title">数据质量指标</h3>
        <el-card shadow="hover" class="quality-card">
          <el-table :data="qualityMetrics" style="width: 100%">
            <el-table-column prop="metric" label="指标名称" width="150"></el-table-column>
            <el-table-column prop="value" label="指标值" width="120"></el-table-column>
            <el-table-column prop="description" label="指标描述"></el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template slot-scope="scope">
                <el-tag :type="scope.row.status === 'good' ? 'success' : scope.row.status === 'warning' ? 'warning' : 'danger'">{{ scope.row.statusText }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>

      <!-- 数据仓库结构 -->
      <div class="section">
        <h3 class="section-title">数据仓库结构</h3>
        <el-card shadow="hover" class="structure-card">
          <div class="structure-header">
            <el-select v-model="selectedLayer" placeholder="选择数据层" class="layer-select">
              <el-option label="全部" value="all"></el-option>
              <el-option label="ODS层" value="ods"></el-option>
              <el-option label="DWD层" value="dwd"></el-option>
              <el-option label="DWS层" value="dws"></el-option>
              <el-option label="ADS层" value="ads"></el-option>
            </el-select>
            <el-input placeholder="搜索表" prefix-icon="el-icon-search" class="search-input"></el-input>
          </div>
          <el-tree
            :data="warehouseStructure"
            :props="treeProps"
            node-key="id"
            default-expand-all
            @node-click="handleNodeClick"
            class="structure-tree"
          >
            <template slot-scope="{ node, data }">
              <span class="tree-node">
                <span>{{ node.label }}</span>
                <span v-if="data.type === 'table'" class="table-size">({{ data.size }})</span>
              </span>
            </template>
          </el-tree>
        </el-card>
      </div>

      <!-- 表详情对话框 -->
      <el-dialog title="表详情" :visible.sync="tableDialogVisible" width="600px">
        <div v-if="selectedTable" class="table-detail">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="表名">{{ selectedTable.name }}</el-descriptions-item>
            <el-descriptions-item label="所属层">{{ selectedTable.layer }}</el-descriptions-item>
            <el-descriptions-item label="数据量">{{ selectedTable.size }}</el-descriptions-item>
            <el-descriptions-item label="更新时间">{{ selectedTable.updateTime }}</el-descriptions-item>
            <el-descriptions-item label="描述" :span="2">{{ selectedTable.description }}</el-descriptions-item>
          </el-descriptions>
          <h4 class="columns-title">表结构</h4>
          <el-table :data="selectedTable.columns" style="width: 100%" class="columns-table">
            <el-table-column prop="name" label="字段名" width="150"></el-table-column>
            <el-table-column prop="type" label="类型" width="120"></el-table-column>
            <el-table-column prop="description" label="描述"></el-table-column>
          </el-table>
        </div>
        <span slot="footer" class="dialog-footer">
          <el-button @click="tableDialogVisible = false">关闭</el-button>
        </span>
      </el-dialog>
    </el-card>
  </div>
</template>

<script>
import { dataWarehouseApi } from '@/api'

export default {
  data() {
    return {
      tableDialogVisible: false,
      selectedLayer: 'all',
      selectedTable: null,
      totalDataSize: '125.8 GB',
      avgProcessTime: '2.5 分钟',
      dataQuality: '98.5%',
      tableCount: 48,
      layerData: [
        { layer: 'ODS层', description: '原始数据层，存储原始数据', dataSize: '85.2 GB', tableCount: 12, updateTime: '2026-04-24 00:00:00' },
        { layer: 'DWD层', description: '明细数据层，存储清洗后的明细数据', dataSize: '65.5 GB', tableCount: 18, updateTime: '2026-04-24 01:00:00' },
        { layer: 'DWS层', description: '主题宽表层，存储主题相关的宽表数据', dataSize: '42.3 GB', tableCount: 10, updateTime: '2026-04-24 02:00:00' },
        { layer: 'ADS层', description: '应用数据层，存储面向应用的数据', dataSize: '15.8 GB', tableCount: 8, updateTime: '2026-04-24 03:00:00' }
      ],
      qualityMetrics: [
        { metric: '数据完整性', value: '99.2%', description: '数据记录的完整程度', status: 'good', statusText: '良好' },
        { metric: '数据准确性', value: '98.7%', description: '数据值的准确程度', status: 'good', statusText: '良好' },
        { metric: '数据一致性', value: '99.5%', description: '数据在不同系统间的一致程度', status: 'good', statusText: '良好' },
        { metric: '数据及时性', value: '95.3%', description: '数据更新的及时程度', status: 'warning', statusText: '警告' },
        { metric: '数据唯一性', value: '99.8%', description: '数据记录的唯一程度', status: 'good', statusText: '良好' }
      ],
      warehouseStructure: [
        {
          id: 'ods',
          label: 'ODS层',
          type: 'layer',
          children: [
            {
              id: 'ods_user',
              label: 'ods_user',
              type: 'table',
              size: '12.5 GB',
              layer: 'ODS层',
              updateTime: '2026-04-24 00:00:00',
              description: '用户原始数据',
              columns: [
                { name: 'user_id', type: 'string', description: '用户ID' },
                { name: 'username', type: 'string', description: '用户名' },
                { name: 'password', type: 'string', description: '密码' },
                { name: 'email', type: 'string', description: '邮箱' },
                { name: 'create_time', type: 'timestamp', description: '创建时间' }
              ]
            },
            {
              id: 'ods_product',
              label: 'ods_product',
              type: 'table',
              size: '8.2 GB',
              layer: 'ODS层',
              updateTime: '2026-04-24 00:00:00',
              description: '商品原始数据',
              columns: [
                { name: 'product_id', type: 'string', description: '商品ID' },
                { name: 'product_name', type: 'string', description: '商品名称' },
                { name: 'price', type: 'decimal', description: '价格' },
                { name: 'category_id', type: 'string', description: '分类ID' },
                { name: 'create_time', type: 'timestamp', description: '创建时间' }
              ]
            }
          ]
        },
        {
          id: 'dwd',
          label: 'DWD层',
          type: 'layer',
          children: [
            {
              id: 'dwd_user',
              label: 'dwd_user',
              type: 'table',
              size: '10.8 GB',
              layer: 'DWD层',
              updateTime: '2026-04-24 01:00:00',
              description: '用户明细数据',
              columns: [
                { name: 'user_id', type: 'string', description: '用户ID' },
                { name: 'username', type: 'string', description: '用户名' },
                { name: 'email', type: 'string', description: '邮箱' },
                { name: 'create_time', type: 'timestamp', description: '创建时间' },
                { name: 'last_login_time', type: 'timestamp', description: '最后登录时间' }
              ]
            }
          ]
        },
        {
          id: 'dws',
          label: 'DWS层',
          type: 'layer',
          children: [
            {
              id: 'dws_user_behavior',
              label: 'dws_user_behavior',
              type: 'table',
              size: '15.3 GB',
              layer: 'DWS层',
              updateTime: '2026-04-24 02:00:00',
              description: '用户行为宽表',
              columns: [
                { name: 'user_id', type: 'string', description: '用户ID' },
                { name: 'login_count', type: 'int', description: '登录次数' },
                { name: 'purchase_count', type: 'int', description: '购买次数' },
                { name: 'total_amount', type: 'decimal', description: '总消费金额' },
                { name: 'last_purchase_time', type: 'timestamp', description: '最后购买时间' }
              ]
            }
          ]
        },
        {
          id: 'ads',
          label: 'ADS层',
          type: 'layer',
          children: [
            {
              id: 'ads_sales',
              label: 'ads_sales',
              type: 'table',
              size: '5.2 GB',
              layer: 'ADS层',
              updateTime: '2026-04-24 03:00:00',
              description: '销售分析数据',
              columns: [
                { name: 'date', type: 'date', description: '日期' },
                { name: 'sales_amount', type: 'decimal', description: '销售金额' },
                { name: 'order_count', type: 'int', description: '订单数' },
                { name: 'user_count', type: 'int', description: '用户数' },
                { name: 'avg_order_amount', type: 'decimal', description: '平均订单金额' }
              ]
            }
          ]
        }
      ],
      treeProps: {
        children: 'children',
        label: 'label'
      }
    }
  },
  methods: {
    refreshData() {
      dataWarehouseApi.getDataWarehouseStatus().then(res => {
        if (res.code === '200') {
          const data = res.data
          this.totalDataSize = data.totalSize
          this.tableCount = data.totalTables
          
          if (data.layers && data.layers.length > 0) {
            this.layerData = data.layers.map(layer => ({
              layer: layer.name + '层',
              description: this.getLayerDescription(layer.name),
              dataSize: layer.size,
              tableCount: layer.tableCount,
              updateTime: layer.lastUpdated
            }))
          }
          
          this.$message.success('数据刷新成功')
        } else {
          this.$message.error(res.message || '数据刷新失败')
        }
      }).catch(error => {
        console.error('获取数据仓库状态失败:', error)
        this.$message.error('数据刷新失败，请检查网络连接')
      })
    },
    getLayerDescription(layerName) {
      const descriptions = {
        'ODS': '原始数据层，存储原始数据',
        'DWD': '明细数据层，存储清洗后的明细数据',
        'DWS': '主题宽表层，存储主题相关的宽表数据',
        'ADS': '应用数据层，存储面向应用的数据'
      }
      return descriptions[layerName] || '数据层'
    },
    handleNodeClick(data) {
      if (data.type === 'table') {
        this.selectedTable = data
        this.tableDialogVisible = true
      }
    }
  },
  created() {
    this.refreshData()
  }
}
</script>

<style scoped>
.data-warehouse {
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

.section {
  margin-bottom: 30px;
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 15px;
  color: #303133;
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
}

.layer-card,
.time-card,
.quality-card,
.structure-card {
  margin-bottom: 20px;
}

.chart-content {
  padding: 20px;
  margin-bottom: 20px;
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

.layer-table {
  margin-top: 20px;
}

.structure-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.layer-select {
  width: 150px;
}

.search-input {
  width: 300px;
}

.structure-tree {
  height: 400px;
  overflow: auto;
}

.tree-node {
  display: flex;
  justify-content: space-between;
  width: 100%;
}

.table-size {
  font-size: 12px;
  color: #909399;
}

.table-detail {
  padding: 20px 0;
}

.columns-title {
  margin: 20px 0 10px 0;
  font-size: 14px;
  font-weight: bold;
}

.columns-table {
  margin-top: 10px;
}
</style>