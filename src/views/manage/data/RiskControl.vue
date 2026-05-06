<template>
  <div class="risk-control">
    <el-card shadow="hover" class="card">
      <div slot="header" class="card-header">
        <span>风险防控管理</span>
        <el-button type="primary" size="small" class="refresh-btn">
          <i class="el-icon-refresh"></i> 刷新数据
        </el-button>
      </div>

      <!-- 风险概览 -->
      <div class="overview">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card danger">
              <div class="stat-content">
                <div class="stat-value">{{ highRiskCount }}</div>
                <div class="stat-label">高风险交易</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card warning">
              <div class="stat-content">
                <div class="stat-value">{{ mediumRiskCount }}</div>
                <div class="stat-label">中风险交易</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card success">
              <div class="stat-content">
                <div class="stat-value">{{ lowRiskCount }}</div>
                <div class="stat-label">低风险交易</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card info">
              <div class="stat-content">
                <div class="stat-value">{{ fraudRate }}%</div>
                <div class="stat-label">欺诈率</div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <!-- 实时交易监控 -->
      <div class="section">
        <h3 class="section-title">实时交易监控</h3>
        <el-card shadow="hover" class="monitor-card">
          <div class="monitor-header">
            <el-select v-model="monitorTimeRange" placeholder="选择时间范围">
              <el-option label="最近1小时" value="1h"></el-option>
              <el-option label="最近6小时" value="6h"></el-option>
              <el-option label="最近24小时" value="24h"></el-option>
              <el-option label="最近7天" value="7d"></el-option>
            </el-select>
            <el-button type="primary" size="small">导出数据</el-button>
          </div>
          <el-table :data="transactionMonitorData" style="width: 100%">
            <el-table-column prop="transactionId" label="交易ID" width="180"></el-table-column>
            <el-table-column prop="userId" label="用户ID" width="120"></el-table-column>
            <el-table-column prop="amount" label="交易金额" width="120"></el-table-column>
            <el-table-column prop="time" label="交易时间" width="180"></el-table-column>
            <el-table-column prop="riskLevel" label="风险等级" width="100">
              <template slot-scope="scope">
                <el-tag :type="getRiskLevelType(scope.row.riskLevel)">{{ scope.row.riskLevel }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="处理状态" width="120">
              <template slot-scope="scope">
                <el-tag :type="scope.row.status === 'processed' ? 'success' : 'warning'">{{ scope.row.status === 'processed' ? '已处理' : '待处理' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template slot-scope="scope">
                <el-button size="small" type="primary">详情</el-button>
                <el-button size="small" type="danger">处理</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>

      <!-- 风险分析 -->
      <div class="section">
        <h3 class="section-title">风险分析</h3>
        <div class="chart-container">
          <el-col :span="12">
            <el-card shadow="hover" class="chart-card">
              <div slot="header" class="chart-header">风险类型分布</div>
              <div class="chart-content">
                <div id="riskTypeChart" class="chart"></div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card shadow="hover" class="chart-card">
              <div slot="header" class="chart-header">风险趋势</div>
              <div class="chart-content">
                <div id="riskTrendChart" class="chart"></div>
              </div>
            </el-card>
          </el-col>
        </div>
      </div>

      <!-- 风险预警 -->
      <div class="section">
        <h3 class="section-title">风险预警</h3>
        <el-card shadow="hover" class="warning-card">
          <el-table :data="riskWarnings" style="width: 100%">
            <el-table-column prop="warningId" label="预警ID" width="150"></el-table-column>
            <el-table-column prop="type" label="预警类型" width="120"></el-table-column>
            <el-table-column prop="description" label="预警描述"></el-table-column>
            <el-table-column prop="level" label="预警级别" width="100">
              <template slot-scope="scope">
                <el-tag :type="getWarningLevelType(scope.row.level)">{{ scope.row.level }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="time" label="预警时间" width="180"></el-table-column>
            <el-table-column prop="status" label="处理状态" width="120">
              <template slot-scope="scope">
                <el-tag :type="scope.row.status === 'resolved' ? 'success' : 'warning'">{{ scope.row.status === 'resolved' ? '已解决' : '未解决' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template slot-scope="scope">
                <el-button size="small" type="primary">处理</el-button>
                <el-button size="small">详情</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>

      <!-- 风险规则管理 -->
      <div class="section">
        <h3 class="section-title">风险规则管理</h3>
        <el-card shadow="hover" class="rule-card">
          <div class="rule-header">
            <el-button type="primary" size="small" @click="addRiskRule">
              <i class="el-icon-plus"></i> 新增规则
            </el-button>
            <el-input placeholder="搜索规则" prefix-icon="el-icon-search" class="search-input"></el-input>
          </div>
          <el-table :data="riskRules" style="width: 100%">
            <el-table-column prop="ruleName" label="规则名称" width="180"></el-table-column>
            <el-table-column prop="ruleType" label="规则类型" width="120"></el-table-column>
            <el-table-column prop="description" label="规则描述"></el-table-column>
            <el-table-column prop="threshold" label="阈值" width="100"></el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template slot-scope="scope">
                <el-switch v-model="scope.row.status"></el-switch>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template slot-scope="scope">
                <el-button size="small" type="primary">编辑</el-button>
                <el-button size="small" type="danger">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>
    </el-card>
  </div>
</template>

<script>
export default {
  data() {
    return {
      highRiskCount: 12,
      mediumRiskCount: 45,
      lowRiskCount: 1280,
      fraudRate: 0.8,
      monitorTimeRange: '24h',
      transactionMonitorData: [
        { transactionId: 'TXN20260424001', userId: 'UID1001', amount: 5800, time: '2026-04-24 14:30:22', riskLevel: '高风险', status: '待处理' },
        { transactionId: 'TXN20260424002', userId: 'UID1002', amount: 1200, time: '2026-04-24 14:28:15', riskLevel: '中风险', status: '待处理' },
        { transactionId: 'TXN20260424003', userId: 'UID1003', amount: 890, time: '2026-04-24 14:25:45', riskLevel: '低风险', status: '已处理' },
        { transactionId: 'TXN20260424004', userId: 'UID1004', amount: 3500, time: '2026-04-24 14:20:10', riskLevel: '高风险', status: '待处理' },
        { transactionId: 'TXN20260424005', userId: 'UID1005', amount: 680, time: '2026-04-24 14:15:30', riskLevel: '低风险', status: '已处理' }
      ],
      riskWarnings: [
        { warningId: 'WARN20260424001', type: '异常登录', description: '用户在异地登录', level: '高', time: '2026-04-24 14:30:22', status: '未解决' },
        { warningId: 'WARN20260424002', type: '大额交易', description: '用户短时间内多次大额交易', level: '中', time: '2026-04-24 14:28:15', status: '未解决' },
        { warningId: 'WARN20260424003', type: '异常行为', description: '用户行为模式异常', level: '低', time: '2026-04-24 14:25:45', status: '已解决' },
        { warningId: 'WARN20260424004', type: '盗号风险', description: '账号存在被盗风险', level: '高', time: '2026-04-24 14:20:10', status: '未解决' }
      ],
      riskRules: [
        { ruleName: '异地登录检测', ruleType: '登录风险', description: '检测用户在异地登录的情况', threshold: 'IP地址变更', status: true },
        { ruleName: '大额交易检测', ruleType: '交易风险', description: '检测用户短时间内的大额交易', threshold: '单笔>5000', status: true },
        { ruleName: '频繁交易检测', ruleType: '交易风险', description: '检测用户频繁交易的情况', threshold: '5分钟内>3笔', status: true },
        { ruleName: '异常行为检测', ruleType: '行为风险', description: '检测用户异常行为模式', threshold: '偏离历史模式', status: false }
      ]
    }
  },
  methods: {
    getRiskLevelType(level) {
      switch(level) {
        case '高风险': return 'danger';
        case '中风险': return 'warning';
        case '低风险': return 'success';
        default: return 'info';
      }
    },
    getWarningLevelType(level) {
      switch(level) {
        case '高': return 'danger';
        case '中': return 'warning';
        case '低': return 'info';
        default: return 'info';
      }
    },
    addRiskRule() {
      this.$message.info('新增风险规则功能开发中')
    }
  }
}
</script>

<style scoped>
.risk-control {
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

.refresh-btn {
  font-size: 12px;
}

.overview {
  margin-bottom: 30px;
}

.stat-card {
  height: 100px;
}

.stat-card.danger .stat-value {
  color: #F56C6C;
}

.stat-card.warning .stat-value {
  color: #E6A23C;
}

.stat-card.success .stat-value {
  color: #67C23A;
}

.stat-card.info .stat-value {
  color: #409EFF;
}

.stat-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
}

.stat-label {
  font-size: 14px;
  color: #606266;
  margin-top: 5px;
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

.monitor-card {
  margin-bottom: 20px;
}

.monitor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.warning-card {
  margin-bottom: 20px;
}

.rule-card {
  margin-bottom: 20px;
}

.rule-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-input {
  width: 300px;
}

.chart-container {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.chart-card {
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
</style>