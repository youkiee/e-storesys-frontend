<template>
  <div class="system-config">
    <el-card shadow="hover" class="card">
      <div slot="header" class="card-header">
        <span>系统配置管理</span>
        <div class="header-actions">
          <el-button type="primary" size="small" @click="exportConfig">
            <i class="el-icon-download"></i> 导出配置
          </el-button>
          <el-button type="success" size="small" @click="importConfig">
            <i class="el-icon-upload"></i> 导入配置
          </el-button>
        </div>
      </div>

      <!-- 配置项管理 -->
      <div class="section">
        <h3 class="section-title">系统参数配置</h3>
        <el-card shadow="hover" class="config-card">
          <div class="config-header">
            <el-input placeholder="搜索配置项" prefix-icon="el-icon-search" class="search-input"></el-input>
            <el-button type="primary" size="small" @click="addConfigItem">
              <i class="el-icon-plus"></i> 新增配置项
            </el-button>
          </div>
          <el-table :data="configItems" style="width: 100%">
            <el-table-column prop="key" label="配置键" width="180"></el-table-column>
            <el-table-column prop="value" label="配置值"></el-table-column>
            <el-table-column prop="description" label="描述"></el-table-column>
            <el-table-column prop="type" label="类型" width="100"></el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template slot-scope="scope">
                <el-switch v-model="scope.row.status"></el-switch>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template slot-scope="scope">
                <el-button size="small" type="primary" @click="editConfigItem(scope.row)">编辑</el-button>
                <el-button size="small" type="danger" @click="deleteConfigItem(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>

      <!-- 配置修改历史 -->
      <div class="section">
        <h3 class="section-title">配置修改历史</h3>
        <el-card shadow="hover" class="history-card">
          <div class="history-header">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              class="date-picker"
            ></el-date-picker>
            <el-input placeholder="搜索修改记录" prefix-icon="el-icon-search" class="search-input"></el-input>
          </div>
          <el-table :data="configHistory" style="width: 100%">
            <el-table-column prop="time" label="修改时间" width="180"></el-table-column>
            <el-table-column prop="operator" label="操作人" width="120"></el-table-column>
            <el-table-column prop="key" label="配置键"></el-table-column>
            <el-table-column prop="oldValue" label="旧值"></el-table-column>
            <el-table-column prop="newValue" label="新值"></el-table-column>
            <el-table-column prop="remark" label="备注"></el-table-column>
          </el-table>
        </el-card>
      </div>

      <!-- 新增/编辑配置项对话框 -->
      <el-dialog title="配置项" :visible.sync="dialogVisible" width="500px">
        <el-form :model="form" label-width="100px">
          <el-form-item label="配置键">
            <el-input v-model="form.key" placeholder="请输入配置键"></el-input>
          </el-form-item>
          <el-form-item label="配置值">
            <el-input v-model="form.value" placeholder="请输入配置值"></el-input>
          </el-form-item>
          <el-form-item label="描述">
            <el-input type="textarea" v-model="form.description" placeholder="请输入描述"></el-input>
          </el-form-item>
          <el-form-item label="类型">
            <el-select v-model="form.type" placeholder="选择类型">
              <el-option label="字符串" value="string"></el-option>
              <el-option label="数字" value="number"></el-option>
              <el-option label="布尔值" value="boolean"></el-option>
              <el-option label="数组" value="array"></el-option>
              <el-option label="对象" value="object"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-switch v-model="form.status"></el-switch>
          </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveConfigItem">保存</el-button>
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
      dateRange: null,
      form: {
        key: '',
        value: '',
        description: '',
        type: 'string',
        status: true
      },
      configItems: [
        { key: 'system.title', value: '在线商城系统', description: '系统标题', type: 'string', status: true },
        { key: 'system.version', value: '1.0.0', description: '系统版本', type: 'string', status: true },
        { key: 'system.maxUploadSize', value: '10485760', description: '最大上传大小(字节)', type: 'number', status: true },
        { key: 'system.sessionTimeout', value: '3600', description: '会话超时时间(秒)', type: 'number', status: true },
        { key: 'system.debug', value: 'false', description: '调试模式', type: 'boolean', status: false },
        { key: 'database.url', value: 'jdbc:mysql://localhost:3306/onlinestore', description: '数据库连接URL', type: 'string', status: true },
        { key: 'redis.host', value: 'localhost', description: 'Redis主机', type: 'string', status: true },
        { key: 'redis.port', value: '6379', description: 'Redis端口', type: 'number', status: true }
      ],
      configHistory: [
        { time: '2026-04-24 14:30:22', operator: 'admin', key: 'system.title', oldValue: '商城系统', newValue: '在线商城系统', remark: '更新系统标题' },
        { time: '2026-04-23 10:15:45', operator: 'admin', key: 'system.maxUploadSize', oldValue: '5242880', newValue: '10485760', remark: '增加上传大小限制' },
        { time: '2026-04-22 09:45:12', operator: 'admin', key: 'system.debug', oldValue: 'true', newValue: 'false', remark: '关闭调试模式' },
        { time: '2026-04-21 16:20:33', operator: 'admin', key: 'redis.port', oldValue: '6378', newValue: '6379', remark: '修正Redis端口' }
      ]
    }
  },
  methods: {
    addConfigItem() {
      this.form = {
        key: '',
        value: '',
        description: '',
        type: 'string',
        status: true
      }
      this.dialogVisible = true
    },
    editConfigItem(item) {
      this.form = { ...item }
      this.dialogVisible = true
    },
    saveConfigItem() {
      this.$message.success('配置项保存成功')
      this.dialogVisible = false
    },
    deleteConfigItem(item) {
      this.$confirm('确定要删除这个配置项吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$message.success('删除成功')
      }).catch(() => {
        this.$message.info('已取消删除')
      })
    },
    exportConfig() {
      this.$message.success('配置导出成功')
    },
    importConfig() {
      this.$message.success('配置导入成功')
    }
  }
}
</script>

<style scoped>
.system-config {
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

.config-card,
.history-card {
  margin-bottom: 20px;
}

.config-header,
.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-input {
  width: 300px;
}

.date-picker {
  width: 200px;
  margin-right: 10px;
}
</style>