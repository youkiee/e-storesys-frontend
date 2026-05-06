<template>
  <div class="security-audit">
    <el-card shadow="hover" class="card">
      <div slot="header" class="card-header">
        <span>安全审计日志</span>
        <div class="header-actions">
          <el-button type="primary" size="small" @click="exportLogs">
            <i class="el-icon-download"></i> 导出日志
          </el-button>
          <el-button type="success" size="small" @click="refreshLogs">
            <i class="el-icon-refresh"></i> 刷新
          </el-button>
        </div>
      </div>

      <!-- 日志概览 -->
      <div class="section">
        <h3 class="section-title">日志概览</h3>
        <div class="overview-container">
          <el-col :span="6" v-for="item in logOverview" :key="item.key" class="overview-card">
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

      <!-- 日志搜索和过滤 -->
      <div class="section">
        <h3 class="section-title">日志搜索和过滤</h3>
        <el-card shadow="hover" class="filter-card">
          <el-form :model="searchForm" label-width="100px" inline>
            <el-form-item label="时间范围">
              <el-date-picker
                v-model="searchForm.timeRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                class="date-picker"
              ></el-date-picker>
            </el-form-item>
            <el-form-item label="日志级别">
              <el-select v-model="searchForm.level" placeholder="选择级别">
                <el-option label="全部" value="all"></el-option>
                <el-option label="调试" value="debug"></el-option>
                <el-option label="信息" value="info"></el-option>
                <el-option label="警告" value="warn"></el-option>
                <el-option label="错误" value="error"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="操作类型">
              <el-select v-model="searchForm.actionType" placeholder="选择操作类型">
                <el-option label="全部" value="all"></el-option>
                <el-option label="登录" value="login"></el-option>
                <el-option label="登出" value="logout"></el-option>
                <el-option label="添加" value="add"></el-option>
                <el-option label="修改" value="update"></el-option>
                <el-option label="删除" value="delete"></el-option>
                <el-option label="查询" value="query"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="用户ID">
              <el-input v-model="searchForm.userId" placeholder="输入用户ID"></el-input>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="searchLogs">搜索</el-button>
              <el-button @click="resetSearch">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>

      <!-- 日志列表 -->
      <div class="section">
        <h3 class="section-title">日志列表</h3>
        <el-card shadow="hover" class="logs-card">
          <el-table :data="logsData" style="width: 100%" height="500">
            <el-table-column prop="logId" label="日志ID" width="120"></el-table-column>
            <el-table-column prop="timestamp" label="时间" width="180"></el-table-column>
            <el-table-column prop="level" label="级别" width="100">
              <template slot-scope="scope">
                <el-tag :type="getLevelType(scope.row.level)">{{ scope.row.levelText }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="userId" label="用户ID" width="120"></el-table-column>
            <el-table-column prop="actionType" label="操作类型" width="120"></el-table-column>
            <el-table-column prop="resource" label="资源" width="200"></el-table-column>
            <el-table-column prop="ipAddress" label="IP地址" width="150"></el-table-column>
            <el-table-column prop="description" label="描述"></el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template slot-scope="scope">
                <el-tag :type="scope.row.status === 'success' ? 'success' : 'danger'">{{ scope.row.statusText }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
          <div class="pagination">
            <el-pagination
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
              :current-page="currentPage"
              :page-sizes="[10, 20, 50, 100]"
              :page-size="pageSize"
              layout="total, sizes, prev, pager, next, jumper"
              :total="totalLogs"
            ></el-pagination>
          </div>
        </el-card>
      </div>

      <!-- 日志详情对话框 -->
      <el-dialog title="日志详情" :visible.sync="detailDialogVisible" width="800px">
        <div class="log-detail">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="日志ID">{{ selectedLog.logId }}</el-descriptions-item>
            <el-descriptions-item label="时间">{{ selectedLog.timestamp }}</el-descriptions-item>
            <el-descriptions-item label="级别">{{ selectedLog.levelText }}</el-descriptions-item>
            <el-descriptions-item label="用户ID">{{ selectedLog.userId }}</el-descriptions-item>
            <el-descriptions-item label="操作类型">{{ selectedLog.actionType }}</el-descriptions-item>
            <el-descriptions-item label="资源">{{ selectedLog.resource }}</el-descriptions-item>
            <el-descriptions-item label="IP地址">{{ selectedLog.ipAddress }}</el-descriptions-item>
            <el-descriptions-item label="用户代理">{{ selectedLog.userAgent }}</el-descriptions-item>
            <el-descriptions-item label="状态" :span="2">
              <el-tag :type="selectedLog.status === 'success' ? 'success' : 'danger'">{{ selectedLog.statusText }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="描述" :span="2">{{ selectedLog.description }}</el-descriptions-item>
            <el-descriptions-item label="详细信息" :span="2">
              <pre>{{ selectedLog.details }}</pre>
            </el-descriptions-item>
          </el-descriptions>
        </div>
        <span slot="footer" class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </span>
      </el-dialog>
    </el-card>
  </div>
</template>

<script>
export default {
  data() {
    return {
      detailDialogVisible: false,
      currentPage: 1,
      pageSize: 10,
      totalLogs: 128,
      searchForm: {
        timeRange: ['2026-04-01', '2026-04-24'],
        level: 'all',
        actionType: 'all',
        userId: ''
      },
      selectedLog: {
        logId: '',
        timestamp: '',
        level: '',
        levelText: '',
        userId: '',
        actionType: '',
        resource: '',
        ipAddress: '',
        userAgent: '',
        status: '',
        statusText: '',
        description: '',
        details: ''
      },
      logOverview: [
        { key: 'totalLogs', label: '总日志数', value: '12,580', change: '+120 今天', changeType: 'positive' },
        { key: 'errorLogs', label: '错误日志', value: '8', change: '+2 今天', changeType: 'negative' },
        { key: 'warningLogs', label: '警告日志', value: '45', change: '+5 今天', changeType: 'warning' },
        { key: 'loginAttempts', label: '登录尝试', value: '128', change: '+15 今天', changeType: 'positive' },
        { key: 'failedLogins', label: '失败登录', value: '12', change: '+3 今天', changeType: 'negative' },
        { key: 'suspiciousActions', label: '可疑操作', value: '5', change: '0 今天', changeType: 'neutral' }
      ],
      logsData: [
        { logId: 'LOG0001', timestamp: '2026-04-24 10:00:00', level: 'info', levelText: '信息', userId: 'admin', actionType: 'login', resource: '系统登录', ipAddress: '192.168.1.100', description: '管理员登录系统', status: 'success', statusText: '成功' },
        { logId: 'LOG0002', timestamp: '2026-04-24 10:05:30', level: 'info', levelText: '信息', userId: 'admin', actionType: 'update', resource: '用户管理', ipAddress: '192.168.1.100', description: '更新用户信息', status: 'success', statusText: '成功' },
        { logId: 'LOG0003', timestamp: '2026-04-24 10:10:15', level: 'warn', levelText: '警告', userId: 'user123', actionType: 'login', resource: '系统登录', ipAddress: '192.168.1.101', description: '登录尝试失败', status: 'failed', statusText: '失败' },
        { logId: 'LOG0004', timestamp: '2026-04-24 10:15:45', level: 'error', levelText: '错误', userId: 'user123', actionType: 'login', resource: '系统登录', ipAddress: '192.168.1.101', description: '登录尝试失败超过限制', status: 'failed', statusText: '失败' },
        { logId: 'LOG0005', timestamp: '2026-04-24 10:20:30', level: 'info', levelText: '信息', userId: 'admin', actionType: 'add', resource: '商品管理', ipAddress: '192.168.1.100', description: '添加新商品', status: 'success', statusText: '成功' },
        { logId: 'LOG0006', timestamp: '2026-04-24 10:25:15', level: 'info', levelText: '信息', userId: 'user456', actionType: 'query', resource: '订单管理', ipAddress: '192.168.1.102', description: '查询订单信息', status: 'success', statusText: '成功' },
        { logId: 'LOG0007', timestamp: '2026-04-24 10:30:00', level: 'warn', levelText: '警告', userId: 'user789', actionType: 'update', resource: '个人信息', ipAddress: '192.168.1.103', description: '修改个人信息', status: 'success', statusText: '成功' },
        { logId: 'LOG0008', timestamp: '2026-04-24 10:35:45', level: 'info', levelText: '信息', userId: 'admin', actionType: 'delete', resource: '商品管理', ipAddress: '192.168.1.100', description: '删除商品', status: 'success', statusText: '成功' },
        { logId: 'LOG0009', timestamp: '2026-04-24 10:40:30', level: 'info', levelText: '信息', userId: 'user123', actionType: 'logout', resource: '系统登出', ipAddress: '192.168.1.101', description: '用户登出系统', status: 'success', statusText: '成功' },
        { logId: 'LOG0010', timestamp: '2026-04-24 10:45:15', level: 'info', levelText: '信息', userId: 'admin', actionType: 'update', resource: '系统配置', ipAddress: '192.168.1.100', description: '更新系统配置', status: 'success', statusText: '成功' }
      ]
    }
  },
  methods: {
    searchLogs() {
      this.$message.success('搜索成功')
    },
    resetSearch() {
      this.searchForm = {
        timeRange: ['2026-04-01', '2026-04-24'],
        level: 'all',
        actionType: 'all',
        userId: ''
      }
      this.$message.info('搜索条件已重置')
    },
    exportLogs() {
      this.$message.success('日志导出成功')
    },
    refreshLogs() {
      this.$message.success('日志已刷新')
    },
    handleSizeChange(size) {
      this.pageSize = size
    },
    handleCurrentChange(current) {
      this.currentPage = current
    },
    getLevelType(level) {
      switch (level) {
        case 'error': return 'danger'
        case 'warn': return 'warning'
        case 'info': return 'info'
        case 'debug': return 'primary'
        default: return 'info'
      }
    },
    viewLogDetail(log) {
      this.selectedLog = {
        ...log,
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.110 Safari/537.36',
        details: JSON.stringify({ browser: 'Chrome 96.0', os: 'Windows 10', device: 'Desktop', sessionId: 'abc123' }, null, 2)
      }
      this.detailDialogVisible = true
    }
  }
}
</script>

<style scoped>
.security-audit {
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

.overview-change.warning {
  color: #E6A23C;
}

.overview-change.neutral {
  color: #909399;
}

.filter-card {
  margin-bottom: 20px;
}

.date-picker {
  width: 300px;
}

.logs-card {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.log-detail pre {
  white-space: pre-wrap;
  word-wrap: break-word;
  background-color: #f5f7fa;
  padding: 10px;
  border-radius: 4px;
  font-family: 'Courier New', Courier, monospace;
}
</style>