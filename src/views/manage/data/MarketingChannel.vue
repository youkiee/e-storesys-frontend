<template>
  <div class="marketing-channel">
    <el-card shadow="hover" class="card">
      <div slot="header" class="card-header">
        <span>营销渠道管理</span>
        <div class="header-actions">
          <el-button type="primary" size="small" @click="addChannel">
            <i class="el-icon-plus"></i> 新增渠道
          </el-button>
          <el-button type="warning" size="small" @click="exportReport">
            <i class="el-icon-download"></i> 导出报告
          </el-button>
        </div>
      </div>

      <!-- 渠道概览 -->
      <div class="section">
        <h3 class="section-title">渠道概览</h3>
        <div class="overview-container">
          <el-col :span="6" v-for="item in overviewStats" :key="item.key" class="overview-card">
            <el-card shadow="hover">
              <div class="overview-item">
                <div class="overview-label">{{ item.label }}</div>
                <div class="overview-value">{{ item.value }}</div>
                <div class="overview-change" :class="item.changeType">{{ item.change }}</div>
              </div>
            </el-card>
          </el-col>
        </div>
      </div>

      <!-- 渠道列表 -->
      <div class="section">
        <h3 class="section-title">渠道列表</h3>
        <el-card shadow="hover" class="channel-list-card">
          <div class="channel-list-header">
            <el-input v-model="channelSearch" placeholder="搜索渠道名称" class="search-input"></el-input>
            <el-select v-model="channelStatus" placeholder="筛选状态" class="status-select">
              <el-option label="全部" value="all"></el-option>
              <el-option label="启用" value="active"></el-option>
              <el-option label="禁用" value="inactive"></el-option>
            </el-select>
          </div>
          <el-table :data="filteredChannels" style="width: 100%">
            <el-table-column prop="channelId" label="渠道ID" width="100"></el-table-column>
            <el-table-column prop="channelName" label="渠道名称"></el-table-column>
            <el-table-column prop="channelType" label="渠道类型" width="120"></el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template slot-scope="scope">
                <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'">{{ scope.row.statusText }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="budget" label="预算" width="120"></el-table-column>
            <el-table-column prop="cost" label="实际花费" width="120"></el-table-column>
            <el-table-column prop="roi" label="ROI" width="100"></el-table-column>
            <el-table-column prop="actions" label="操作" width="150">
              <template slot-scope="scope">
                <el-button type="primary" size="small" @click="editChannel(scope.row)">编辑</el-button>
                <el-button type="danger" size="small" @click="deleteChannel(scope.row.channelId)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>

      <!-- 渠道效果分析 -->
      <div class="section">
        <h3 class="section-title">渠道效果分析</h3>
        <el-card shadow="hover" class="analytics-card">
          <div class="analytics-header">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              class="date-picker"
            ></el-date-picker>
            <el-select v-model="analyticsType" placeholder="选择分析维度" class="analytics-select">
              <el-option label="按渠道" value="channel"></el-option>
              <el-option label="按时间" value="time"></el-option>
              <el-option label="按地域" value="region"></el-option>
            </el-select>
          </div>
          <div class="analytics-content">
            <el-col :span="12">
              <div class="chart-container">
                <h4>转化漏斗</h4>
                <div id="funnelChart" class="chart"></div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="chart-container">
                <h4>渠道ROI对比</h4>
                <div id="roiChart" class="chart"></div>
              </div>
            </el-col>
          </div>
        </el-card>
      </div>

      <!-- 预算管理 -->
      <div class="section">
        <h3 class="section-title">预算管理</h3>
        <el-card shadow="hover" class="budget-card">
          <div class="budget-header">
            <h4>预算分配</h4>
            <el-button type="primary" size="small" @click="adjustBudget">调整预算</el-button>
          </div>
          <div class="budget-content">
            <el-table :data="budgetAllocation" style="width: 100%">
              <el-table-column prop="channelName" label="渠道名称"></el-table-column>
              <el-table-column prop="totalBudget" label="总预算" width="120"></el-table-column>
              <el-table-column prop="usedBudget" label="已使用" width="120"></el-table-column>
              <el-table-column prop="remainingBudget" label="剩余" width="120"></el-table-column>
              <el-table-column prop="usageRate" label="使用率" width="120">
                <template slot-scope="scope">
                  <el-progress :percentage="parseInt(scope.row.usageRate)" :color="getProgressColor(scope.row.usageRate)"></el-progress>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-card>
      </div>

      <!-- 新增/编辑渠道对话框 -->
      <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="600px">
        <el-form :model="channelForm" label-width="100px">
          <el-form-item label="渠道名称">
            <el-input v-model="channelForm.channelName" placeholder="请输入渠道名称"></el-input>
          </el-form-item>
          <el-form-item label="渠道类型">
            <el-select v-model="channelForm.channelType" placeholder="请选择渠道类型">
              <el-option label="社交媒体" value="social"></el-option>
              <el-option label="搜索引擎" value="search"></el-option>
              <el-option label="电子邮件" value="email"></el-option>
              <el-option label="线下活动" value="offline"></el-option>
              <el-option label="合作伙伴" value="partner"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="渠道状态">
            <el-switch v-model="channelForm.status" active-text="启用" inactive-text="禁用"></el-switch>
          </el-form-item>
          <el-form-item label="预算">
            <el-input v-model="channelForm.budget" placeholder="请输入预算" type="number"></el-input>
          </el-form-item>
          <el-form-item label="描述">
            <el-input v-model="channelForm.description" placeholder="请输入渠道描述" type="textarea" rows="3"></el-input>
          </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveChannel">保存</el-button>
        </span>
      </el-dialog>

      <!-- 调整预算对话框 -->
      <el-dialog title="调整预算" :visible.sync="budgetDialogVisible" width="600px">
        <el-form :model="budgetForm" label-width="100px">
          <el-form-item label="渠道">
            <el-select v-model="budgetForm.channelId" placeholder="请选择渠道">
              <el-option v-for="channel in channels" :key="channel.channelId" :label="channel.channelName" :value="channel.channelId"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="新预算">
            <el-input v-model="budgetForm.newBudget" placeholder="请输入新预算" type="number"></el-input>
          </el-form-item>
          <el-form-item label="调整原因">
            <el-input v-model="budgetForm.reason" placeholder="请输入调整原因" type="textarea" rows="3"></el-input>
          </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
          <el-button @click="budgetDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveBudget">保存</el-button>
        </span>
      </el-dialog>
    </el-card>
  </div>
</template>

<script>
export default {
  data() {
    return {
      dialogVisible: false,
      budgetDialogVisible: false,
      dialogTitle: '新增渠道',
      channelSearch: '',
      channelStatus: 'all',
      dateRange: ['2026-04-01', '2026-04-24'],
      analyticsType: 'channel',
      channelForm: {
        channelId: '',
        channelName: '',
        channelType: '',
        status: true,
        budget: '',
        description: ''
      },
      budgetForm: {
        channelId: '',
        newBudget: '',
        reason: ''
      },
      overviewStats: [
        { key: 'totalChannels', label: '总渠道数', value: '25', change: '+2 本周', changeType: 'positive' },
        { key: 'activeChannels', label: '活跃渠道', value: '20', change: '0 本周', changeType: 'neutral' },
        { key: 'totalBudget', label: '总预算', value: '¥500,000', change: '+10% 本月', changeType: 'positive' },
        { key: 'totalCost', label: '总花费', value: '¥320,000', change: '+5% 本月', changeType: 'positive' },
        { key: 'totalRevenue', label: '总收益', value: '¥1,250,000', change: '+15% 本月', changeType: 'positive' },
        { key: 'avgRoi', label: '平均ROI', value: '3.9', change: '+0.2 本月', changeType: 'positive' }
      ],
      channels: [
        { channelId: 'C001', channelName: '微信公众号', channelType: '社交媒体', status: 'active', statusText: '启用', budget: '¥50,000', cost: '¥35,000', roi: '4.2' },
        { channelId: 'C002', channelName: '微博', channelType: '社交媒体', status: 'active', statusText: '启用', budget: '¥40,000', cost: '¥28,000', roi: '3.8' },
        { channelId: 'C003', channelName: '百度搜索', channelType: '搜索引擎', status: 'active', statusText: '启用', budget: '¥80,000', cost: '¥60,000', roi: '3.5' },
        { channelId: 'C004', channelName: '谷歌搜索', channelType: '搜索引擎', status: 'active', statusText: '启用', budget: '¥60,000', cost: '¥45,000', roi: '3.2' },
        { channelId: 'C005', channelName: '邮件营销', channelType: '电子邮件', status: 'active', statusText: '启用', budget: '¥20,000', cost: '¥15,000', roi: '4.5' },
        { channelId: 'C006', channelName: '线下活动', channelType: '线下活动', status: 'inactive', statusText: '禁用', budget: '¥50,000', cost: '¥0', roi: '0' }
      ],
      budgetAllocation: [
        { channelName: '微信公众号', totalBudget: '¥50,000', usedBudget: '¥35,000', remainingBudget: '¥15,000', usageRate: '70%' },
        { channelName: '微博', totalBudget: '¥40,000', usedBudget: '¥28,000', remainingBudget: '¥12,000', usageRate: '70%' },
        { channelName: '百度搜索', totalBudget: '¥80,000', usedBudget: '¥60,000', remainingBudget: '¥20,000', usageRate: '75%' },
        { channelName: '谷歌搜索', totalBudget: '¥60,000', usedBudget: '¥45,000', remainingBudget: '¥15,000', usageRate: '75%' },
        { channelName: '邮件营销', totalBudget: '¥20,000', usedBudget: '¥15,000', remainingBudget: '¥5,000', usageRate: '75%' },
        { channelName: '线下活动', totalBudget: '¥50,000', usedBudget: '¥0', remainingBudget: '¥50,000', usageRate: '0%' }
      ]
    }
  },
  computed: {
    filteredChannels() {
      return this.channels.filter(channel => {
        const matchesSearch = channel.channelName.toLowerCase().includes(this.channelSearch.toLowerCase())
        const matchesStatus = this.channelStatus === 'all' || channel.status === this.channelStatus
        return matchesSearch && matchesStatus
      })
    }
  },
  methods: {
    addChannel() {
      this.dialogTitle = '新增渠道'
      this.channelForm = {
        channelId: '',
        channelName: '',
        channelType: '',
        status: true,
        budget: '',
        description: ''
      }
      this.dialogVisible = true
    },
    editChannel(channel) {
      this.dialogTitle = '编辑渠道'
      this.channelForm = {
        channelId: channel.channelId,
        channelName: channel.channelName,
        channelType: channel.channelType,
        status: channel.status === 'active',
        budget: channel.budget.replace('¥', ''),
        description: ''
      }
      this.dialogVisible = true
    },
    deleteChannel(channelId) {
      this.$confirm('确定要删除该渠道吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$message.success('删除成功')
      }).catch(() => {
        this.$message.info('已取消删除')
      })
    },
    saveChannel() {
      this.$message.success('保存成功')
      this.dialogVisible = false
    },
    adjustBudget() {
      this.budgetForm = {
        channelId: '',
        newBudget: '',
        reason: ''
      }
      this.budgetDialogVisible = true
    },
    saveBudget() {
      this.$message.success('预算调整成功')
      this.budgetDialogVisible = false
    },
    exportReport() {
      this.$message.success('报告导出成功')
    },
    getProgressColor(usageRate) {
      const rate = parseInt(usageRate)
      if (rate < 60) return '#67C23A'
      if (rate < 90) return '#E6A23C'
      return '#F56C6C'
    }
  }
}
</script>

<style scoped>
.marketing-channel {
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
  gap: 10px;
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

.overview-container {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.overview-card {
  flex: 1;
  min-width: 200px;
}

.overview-item {
  text-align: center;
}

.overview-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 10px;
}

.overview-value {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 5px;
}

.overview-change {
  font-size: 12px;
}

.overview-change.positive {
  color: #67C23A;
}

.overview-change.negative {
  color: #F56C6C;
}

.overview-change.neutral {
  color: #909399;
}

.channel-list-card,
.analytics-card,
.budget-card {
  margin-bottom: 20px;
}

.channel-list-header,
.analytics-header,
.budget-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-input,
.status-select,
.date-picker,
.analytics-select {
  width: 200px;
}

.analytics-content {
  display: flex;
  gap: 20px;
}

.chart-container {
  flex: 1;
}

.chart-container h4 {
  margin: 0 0 15px 0;
  font-size: 14px;
  font-weight: bold;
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

.budget-content {
  margin-top: 20px;
}

.budget-header h4 {
  margin: 0;
  font-size: 16px;
  font-weight: bold;
}
</style>