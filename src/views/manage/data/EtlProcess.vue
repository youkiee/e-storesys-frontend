<template>
  <div class="etl-process">
    <el-card shadow="hover" class="card">
      <div slot="header" class="card-header">
        <span>ETL流程管理</span>
        <el-button type="primary" size="small" @click="addEtlProcess">
          <i class="el-icon-plus"></i> 新增ETL流程
        </el-button>
      </div>

      <!-- ETL流程列表 -->
      <div class="section">
        <h3 class="section-title">ETL流程列表</h3>
        <el-card shadow="hover" class="process-card">
          <div class="process-header">
            <el-input placeholder="搜索流程" prefix-icon="el-icon-search" class="search-input"></el-input>
            <el-select v-model="statusFilter" placeholder="筛选状态" class="status-filter">
              <el-option label="全部" value="all"></el-option>
              <el-option label="运行中" value="running"></el-option>
              <el-option label="已完成" value="completed"></el-option>
              <el-option label="失败" value="failed"></el-option>
              <el-option label="待执行" value="pending"></el-option>
            </el-select>
          </div>
          <el-table :data="etlProcesses" style="width: 100%">
            <el-table-column prop="processId" label="流程ID" width="120"></el-table-column>
            <el-table-column prop="processName" label="流程名称"></el-table-column>
            <el-table-column prop="source" label="数据源" width="150"></el-table-column>
            <el-table-column prop="target" label="目标数据" width="150"></el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template slot-scope="scope">
                <el-tag :type="getStatusType(scope.row.status)">{{ scope.row.statusText }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="lastRunTime" label="最后运行时间" width="180"></el-table-column>
            <el-table-column label="操作" width="200">
              <template slot-scope="scope">
                <el-button size="small" type="primary" @click="runProcess(scope.row)">运行</el-button>
                <el-button size="small" @click="editProcess(scope.row)">编辑</el-button>
                <el-button size="small" type="danger" @click="deleteProcess(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>

      <!-- 数据清洗规则 -->
      <div class="section">
        <h3 class="section-title">数据清洗规则</h3>
        <el-card shadow="hover" class="rule-card">
          <div class="rule-header">
            <el-button type="primary" size="small" @click="addRule">
              <i class="el-icon-plus"></i> 新增清洗规则
            </el-button>
          </div>
          <el-table :data="cleaningRules" style="width: 100%">
            <el-table-column prop="ruleId" label="规则ID" width="100"></el-table-column>
            <el-table-column prop="ruleName" label="规则名称"></el-table-column>
            <el-table-column prop="ruleType" label="规则类型" width="120"></el-table-column>
            <el-table-column prop="description" label="描述"></el-table-column>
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

      <!-- ETL执行日志 -->
      <div class="section">
        <h3 class="section-title">ETL执行日志</h3>
        <el-card shadow="hover" class="log-card">
          <div class="log-header">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              class="date-picker"
            ></el-date-picker>
            <el-input placeholder="搜索日志" prefix-icon="el-icon-search" class="search-input"></el-input>
          </div>
          <el-table :data="etlLogs" style="width: 100%">
            <el-table-column prop="logId" label="日志ID" width="120"></el-table-column>
            <el-table-column prop="processId" label="流程ID" width="120"></el-table-column>
            <el-table-column prop="processName" label="流程名称"></el-table-column>
            <el-table-column prop="startTime" label="开始时间" width="180"></el-table-column>
            <el-table-column prop="endTime" label="结束时间" width="180"></el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template slot-scope="scope">
                <el-tag :type="getStatusType(scope.row.status)">{{ scope.row.statusText }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="duration" label="执行时长" width="100"></el-table-column>
            <el-table-column label="操作" width="100">
              <template slot-scope="scope">
                <el-button size="small" @click="viewLogDetail(scope.row)">查看</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>

      <!-- 数据处理结果 -->
      <div class="section">
        <h3 class="section-title">数据处理结果</h3>
        <el-card shadow="hover" class="result-card">
          <div class="result-header">
            <el-select v-model="resultFilter" placeholder="筛选结果" class="result-filter">
              <el-option label="全部" value="all"></el-option>
              <el-option label="成功" value="success"></el-option>
              <el-option label="失败" value="failure"></el-option>
            </el-select>
          </div>
          <el-table :data="processResults" style="width: 100%">
            <el-table-column prop="resultId" label="结果ID" width="120"></el-table-column>
            <el-table-column prop="processId" label="流程ID" width="120"></el-table-column>
            <el-table-column prop="processName" label="流程名称"></el-table-column>
            <el-table-column prop="sourceCount" label="源数据量" width="120"></el-table-column>
            <el-table-column prop="targetCount" label="目标数据量" width="120"></el-table-column>
            <el-table-column prop="errorCount" label="错误数据量" width="120"></el-table-column>
            <el-table-column prop="successRate" label="成功率" width="100"></el-table-column>
            <el-table-column prop="runTime" label="运行时间" width="180"></el-table-column>
          </el-table>
        </el-card>
      </div>

      <!-- 新增/编辑ETL流程对话框 -->
      <el-dialog title="ETL流程" :visible.sync="dialogVisible" width="600px">
        <el-form :model="form" label-width="120px">
          <el-form-item label="流程名称">
            <el-input v-model="form.processName" placeholder="请输入流程名称"></el-input>
          </el-form-item>
          <el-form-item label="数据源">
            <el-select v-model="form.source" placeholder="选择数据源">
              <el-option label="业务数据库" value="business_db"></el-option>
              <el-option label="用户行为日志" value="user_log"></el-option>
              <el-option label="外部API" value="external_api"></el-option>
              <el-option label="文件系统" value="file_system"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="目标数据">
            <el-select v-model="form.target" placeholder="选择目标数据">
              <el-option label="ODS层" value="ods"></el-option>
              <el-option label="DWD层" value="dwd"></el-option>
              <el-option label="DWS层" value="dws"></el-option>
              <el-option label="ADS层" value="ads"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="执行计划">
            <el-select v-model="form.schedule" placeholder="选择执行计划">
              <el-option label="每天执行" value="daily"></el-option>
              <el-option label="每周执行" value="weekly"></el-option>
              <el-option label="每月执行" value="monthly"></el-option>
              <el-option label="手动执行" value="manual"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="清洗规则">
            <el-select v-model="form.rules" multiple placeholder="选择清洗规则">
              <el-option label="去重" value="deduplication"></el-option>
              <el-option label="空值处理" value="null_processing"></el-option>
              <el-option label="格式转换" value="format_conversion"></el-option>
              <el-option label="数据校验" value="data_validation"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="描述">
            <el-input type="textarea" v-model="form.description" placeholder="请输入流程描述"></el-input>
          </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveProcess">保存</el-button>
        </span>
      </el-dialog>

      <!-- 日志详情对话框 -->
      <el-dialog title="日志详情" :visible.sync="logDialogVisible" width="800px" height="600px">
        <div class="log-content">
          <el-scrollbar style="height: 400px;">
            <pre>{{ logDetail }}</pre>
          </el-scrollbar>
        </div>
        <span slot="footer" class="dialog-footer">
          <el-button @click="logDialogVisible = false">关闭</el-button>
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
      logDialogVisible: false,
      statusFilter: 'all',
      resultFilter: 'all',
      dateRange: null,
      logDetail: '',
      form: {
        processId: '',
        processName: '',
        source: '',
        target: '',
        schedule: '',
        rules: [],
        description: ''
      },
      etlProcesses: [
        {
          processId: 'ETL001',
          processName: '用户数据ETL',
          source: 'business_db',
          target: 'dwd',
          status: 'running',
          statusText: '运行中',
          lastRunTime: '2026-04-24 01:00:00'
        },
        {
          processId: 'ETL002',
          processName: '商品数据ETL',
          source: 'business_db',
          target: 'dwd',
          status: 'completed',
          statusText: '已完成',
          lastRunTime: '2026-04-24 02:00:00'
        },
        {
          processId: 'ETL003',
          processName: '订单数据ETL',
          source: 'business_db',
          target: 'dwd',
          status: 'failed',
          statusText: '失败',
          lastRunTime: '2026-04-24 03:00:00'
        },
        {
          processId: 'ETL004',
          processName: '用户行为数据ETL',
          source: 'user_log',
          target: 'ods',
          status: 'pending',
          statusText: '待执行',
          lastRunTime: '2026-04-23 00:00:00'
        }
      ],
      cleaningRules: [
        {
          ruleId: 'RULE001',
          ruleName: '用户数据去重',
          ruleType: '去重',
          description: '根据用户ID去重',
          status: true
        },
        {
          ruleId: 'RULE002',
          ruleName: '商品价格空值处理',
          ruleType: '空值处理',
          description: '将空价格设置为0',
          status: true
        },
        {
          ruleId: 'RULE003',
          ruleName: '日期格式转换',
          ruleType: '格式转换',
          description: '将字符串日期转换为标准格式',
          status: true
        },
        {
          ruleId: 'RULE004',
          ruleName: '订单金额校验',
          ruleType: '数据校验',
          description: '校验订单金额是否合理',
          status: false
        }
      ],
      etlLogs: [
        {
          logId: 'LOG001',
          processId: 'ETL001',
          processName: '用户数据ETL',
          startTime: '2026-04-24 01:00:00',
          endTime: '2026-04-24 01:05:30',
          status: 'completed',
          statusText: '已完成',
          duration: '5分30秒'
        },
        {
          logId: 'LOG002',
          processId: 'ETL002',
          processName: '商品数据ETL',
          startTime: '2026-04-24 02:00:00',
          endTime: '2026-04-24 02:03:15',
          status: 'completed',
          statusText: '已完成',
          duration: '3分15秒'
        },
        {
          logId: 'LOG003',
          processId: 'ETL003',
          processName: '订单数据ETL',
          startTime: '2026-04-24 03:00:00',
          endTime: '2026-04-24 03:02:45',
          status: 'failed',
          statusText: '失败',
          duration: '2分45秒'
        }
      ],
      processResults: [
        {
          resultId: 'RESULT001',
          processId: 'ETL001',
          processName: '用户数据ETL',
          sourceCount: 12580,
          targetCount: 12580,
          errorCount: 0,
          successRate: '100%',
          runTime: '2026-04-24 01:00:00'
        },
        {
          resultId: 'RESULT002',
          processId: 'ETL002',
          processName: '商品数据ETL',
          sourceCount: 3240,
          targetCount: 3240,
          errorCount: 0,
          successRate: '100%',
          runTime: '2026-04-24 02:00:00'
        },
        {
          resultId: 'RESULT003',
          processId: 'ETL003',
          processName: '订单数据ETL',
          sourceCount: 8540,
          targetCount: 8500,
          errorCount: 40,
          successRate: '99.5%',
          runTime: '2026-04-24 03:00:00'
        }
      ]
    }
  },
  methods: {
    getStatusType(status) {
      switch(status) {
        case 'running': return 'warning';
        case 'completed': return 'success';
        case 'failed': return 'danger';
        case 'pending': return 'info';
        default: return 'info';
      }
    },
    addEtlProcess() {
      this.form = {
        processId: '',
        processName: '',
        source: '',
        target: '',
        schedule: '',
        rules: [],
        description: ''
      }
      this.dialogVisible = true
    },
    editProcess(process) {
      this.form = { ...process }
      this.dialogVisible = true
    },
    saveProcess() {
      this.$message.success('流程保存成功')
      this.dialogVisible = false
    },
    deleteProcess(process) {
      this.$confirm('确定要删除这个流程吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$message.success('删除成功')
      }).catch(() => {
        this.$message.info('已取消删除')
      })
    },
    runProcess(process) {
      this.$message.success('流程开始运行')
    },
    addRule() {
      this.$message.info('新增清洗规则功能开发中')
    },
    viewLogDetail(log) {
      this.logDetail = `[2026-04-24 01:00:00] 流程开始执行\n[2026-04-24 01:00:01] 连接数据源成功\n[2026-04-24 01:00:05] 开始数据抽取\n[2026-04-24 01:02:30] 数据抽取完成，共12580条记录\n[2026-04-24 01:02:35] 开始数据清洗\n[2026-04-24 01:04:15] 数据清洗完成\n[2026-04-24 01:04:20] 开始数据加载\n[2026-04-24 01:05:25] 数据加载完成\n[2026-04-24 01:05:30] 流程执行成功`
      this.logDialogVisible = true
    }
  }
}
</script>

<style scoped>
.etl-process {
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

.process-card,
.rule-card,
.log-card,
.result-card {
  margin-bottom: 20px;
}

.process-header,
.rule-header,
.log-header,
.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-input {
  width: 300px;
}

.status-filter,
.result-filter {
  width: 150px;
}

.date-picker {
  width: 200px;
  margin-right: 10px;
}

.log-content {
  margin: 20px 0;
}

.log-content pre {
  white-space: pre-wrap;
  font-family: monospace;
  font-size: 14px;
  line-height: 1.5;
  color: #333;
}
</style>