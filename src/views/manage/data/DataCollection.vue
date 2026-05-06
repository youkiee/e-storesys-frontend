<template>
  <div class="data-collection">
    <el-card shadow="hover" class="card">
      <div slot="header" class="card-header">
        <span>数据采集管理</span>
        <el-button type="primary" size="small" @click="addTask">
          <i class="el-icon-plus"></i> 新增采集任务
        </el-button>
      </div>

      <!-- 采集任务列表 -->
      <div class="section">
        <h3 class="section-title">采集任务列表</h3>
        <el-card shadow="hover" class="task-card">
          <div class="task-header">
            <el-input placeholder="搜索任务" prefix-icon="el-icon-search" class="search-input"></el-input>
            <el-select v-model="statusFilter" placeholder="筛选状态" class="status-filter">
              <el-option label="全部" value="all"></el-option>
              <el-option label="运行中" value="running"></el-option>
              <el-option label="已完成" value="completed"></el-option>
              <el-option label="失败" value="failed"></el-option>
              <el-option label="待执行" value="pending"></el-option>
            </el-select>
          </div>
          <el-table :data="collectionTasks" style="width: 100%">
            <el-table-column prop="taskId" label="任务ID" width="120"></el-table-column>
            <el-table-column prop="taskName" label="任务名称"></el-table-column>
            <el-table-column prop="dataSource" label="数据源" width="150"></el-table-column>
            <el-table-column prop="schedule" label="执行计划" width="150"></el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template slot-scope="scope">
                <el-tag :type="getStatusType(scope.row.status)">{{ scope.row.statusText }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="progress" label="进度" width="120">
              <template slot-scope="scope">
                <el-progress :percentage="scope.row.progress" :status="scope.row.progress === 100 ? 'success' : ''"></el-progress>
              </template>
            </el-table-column>
            <el-table-column prop="lastRunTime" label="最后运行时间" width="180"></el-table-column>
            <el-table-column label="操作" width="200">
              <template slot-scope="scope">
                <el-button size="small" type="primary" @click="runTask(scope.row)">运行</el-button>
                <el-button size="small" @click="editTask(scope.row)">编辑</el-button>
                <el-button size="small" type="danger" @click="deleteTask(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>

      <!-- 任务详情 -->
      <div class="section">
        <h3 class="section-title">任务详情</h3>
        <el-card shadow="hover" class="detail-card" v-if="selectedTask">
          <div class="detail-header">
            <h4>{{ selectedTask.taskName }}</h4>
            <el-button size="small" type="primary" @click="viewLog(selectedTask)">查看日志</el-button>
          </div>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="任务ID">{{ selectedTask.taskId }}</el-descriptions-item>
            <el-descriptions-item label="数据源">{{ selectedTask.dataSource }}</el-descriptions-item>
            <el-descriptions-item label="执行计划">{{ selectedTask.schedule }}</el-descriptions-item>
            <el-descriptions-item label="状态">{{ selectedTask.statusText }}</el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ selectedTask.createTime }}</el-descriptions-item>
            <el-descriptions-item label="最后运行时间">{{ selectedTask.lastRunTime }}</el-descriptions-item>
            <el-descriptions-item label="下次运行时间">{{ selectedTask.nextRunTime }}</el-descriptions-item>
            <el-descriptions-item label="执行次数">{{ selectedTask.runCount }}</el-descriptions-item>
            <el-descriptions-item label="成功次数" :span="2">{{ selectedTask.successCount }}</el-descriptions-item>
            <el-descriptions-item label="失败次数" :span="2">{{ selectedTask.failCount }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
        <el-empty v-else description="请选择一个任务查看详情" style="margin: 40px 0;"></el-empty>
      </div>

      <!-- 新增/编辑任务对话框 -->
      <el-dialog title="采集任务" :visible.sync="dialogVisible" width="600px">
        <el-form :model="form" label-width="120px">
          <el-form-item label="任务名称">
            <el-input v-model="form.taskName" placeholder="请输入任务名称"></el-input>
          </el-form-item>
          <el-form-item label="数据源">
            <el-select v-model="form.dataSource" placeholder="选择数据源">
              <el-option label="业务数据库" value="business_db"></el-option>
              <el-option label="用户行为日志" value="user_log"></el-option>
              <el-option label="外部API" value="external_api"></el-option>
              <el-option label="文件系统" value="file_system"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="数据类型">
            <el-select v-model="form.dataType" placeholder="选择数据类型">
              <el-option label="用户数据" value="user"></el-option>
              <el-option label="商品数据" value="product"></el-option>
              <el-option label="订单数据" value="order"></el-option>
              <el-option label="行为数据" value="behavior"></el-option>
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
          <el-form-item label="执行时间">
            <el-time-picker v-model="form.executionTime" placeholder="选择执行时间"></el-time-picker>
          </el-form-item>
          <el-form-item label="描述">
            <el-input type="textarea" v-model="form.description" placeholder="请输入任务描述"></el-input>
          </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveTask">保存</el-button>
        </span>
      </el-dialog>

      <!-- 日志查看对话框 -->
      <el-dialog title="任务日志" :visible.sync="logDialogVisible" width="800px" height="600px">
        <div class="log-content">
          <el-scrollbar style="height: 400px;">
            <pre>{{ taskLog }}</pre>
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
      selectedTask: null,
      taskLog: '',
      form: {
        taskId: '',
        taskName: '',
        dataSource: '',
        dataType: '',
        schedule: '',
        executionTime: null,
        description: ''
      },
      collectionTasks: [
        {
          taskId: 'TASK001',
          taskName: '用户行为数据采集',
          dataSource: 'user_log',
          dataType: 'behavior',
          schedule: 'daily',
          status: 'running',
          statusText: '运行中',
          progress: 65,
          createTime: '2026-04-01 10:00:00',
          lastRunTime: '2026-04-24 00:00:00',
          nextRunTime: '2026-04-25 00:00:00',
          runCount: 24,
          successCount: 20,
          failCount: 4
        },
        {
          taskId: 'TASK002',
          taskName: '商品数据同步',
          dataSource: 'business_db',
          dataType: 'product',
          schedule: 'hourly',
          status: 'completed',
          statusText: '已完成',
          progress: 100,
          createTime: '2026-04-01 10:00:00',
          lastRunTime: '2026-04-24 14:00:00',
          nextRunTime: '2026-04-24 15:00:00',
          runCount: 144,
          successCount: 144,
          failCount: 0
        },
        {
          taskId: 'TASK003',
          taskName: '订单数据采集',
          dataSource: 'business_db',
          dataType: 'order',
          schedule: 'daily',
          status: 'failed',
          statusText: '失败',
          progress: 0,
          createTime: '2026-04-01 10:00:00',
          lastRunTime: '2026-04-23 00:00:00',
          nextRunTime: '2026-04-24 00:00:00',
          runCount: 23,
          successCount: 18,
          failCount: 5
        },
        {
          taskId: 'TASK004',
          taskName: '外部API数据采集',
          dataSource: 'external_api',
          dataType: 'product',
          schedule: 'weekly',
          status: 'pending',
          statusText: '待执行',
          progress: 0,
          createTime: '2026-04-01 10:00:00',
          lastRunTime: '2026-04-20 00:00:00',
          nextRunTime: '2026-04-27 00:00:00',
          runCount: 4,
          successCount: 4,
          failCount: 0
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
    addTask() {
      this.form = {
        taskId: '',
        taskName: '',
        dataSource: '',
        dataType: '',
        schedule: '',
        executionTime: null,
        description: ''
      }
      this.dialogVisible = true
    },
    editTask(task) {
      this.form = { ...task }
      this.dialogVisible = true
    },
    saveTask() {
      this.$message.success('任务保存成功')
      this.dialogVisible = false
    },
    deleteTask(task) {
      this.$confirm('确定要删除这个任务吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$message.success('删除成功')
      }).catch(() => {
        this.$message.info('已取消删除')
      })
    },
    runTask(task) {
      this.$message.success('任务开始运行')
    },
    viewLog(task) {
      this.taskLog = `[2026-04-24 00:00:00] 任务开始执行\n[2026-04-24 00:00:01] 连接数据源成功\n[2026-04-24 00:00:05] 开始采集数据\n[2026-04-24 00:05:30] 采集进度：50%\n[2026-04-24 00:10:45] 采集进度：100%\n[2026-04-24 00:10:50] 数据处理完成\n[2026-04-24 00:10:55] 任务执行成功`
      this.logDialogVisible = true
    }
  }
}
</script>

<style scoped>
.data-collection {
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

.task-card,
.detail-card {
  margin-bottom: 20px;
}

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-input {
  width: 300px;
}

.status-filter {
  width: 150px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.detail-header h4 {
  margin: 0;
  font-size: 16px;
  font-weight: bold;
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