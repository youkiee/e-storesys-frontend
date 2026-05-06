<template>
  <div class="security-config">
    <el-card shadow="hover" class="card">
      <div slot="header" class="card-header">
        <span>安全配置管理</span>
        <div class="header-actions">
          <el-button type="primary" size="small" @click="saveConfig">
            <i class="el-icon-check"></i> 保存配置
          </el-button>
          <el-button type="warning" size="small" @click="exportConfig">
            <i class="el-icon-download"></i> 导出配置
          </el-button>
        </div>
      </div>

      <!-- 安全设置概览 -->
      <div class="section">
        <h3 class="section-title">安全设置概览</h3>
        <div class="overview-container">
          <el-col :span="8" v-for="item in securityOverview" :key="item.key" class="overview-card">
            <el-card shadow="hover">
              <div class="overview-item">
                <div class="overview-label">{{ item.label }}</div>
                <div class="overview-value">{{ item.value }}</div>
                <div class="overview-status" :class="item.statusType">{{ item.status }}</div>
              </div>
            </el-card>
          </el-col>
        </div>
      </div>

      <!-- 访问控制 -->
      <div class="section">
        <h3 class="section-title">访问控制</h3>
        <el-card shadow="hover" class="config-card">
          <el-form :model="accessControl" label-width="150px">
            <el-form-item label="登录尝试限制">
              <el-input-number v-model="accessControl.loginAttempts" :min="1" :max="10" :step="1"></el-input-number>
              <span class="form-hint">次/分钟</span>
            </el-form-item>
            <el-form-item label="登录失败锁定时间">
              <el-input-number v-model="accessControl.lockoutTime" :min="1" :max="1440" :step="1"></el-input-number>
              <span class="form-hint">分钟</span>
            </el-form-item>
            <el-form-item label="会话超时时间">
              <el-input-number v-model="accessControl.sessionTimeout" :min="1" :max="1440" :step="1"></el-input-number>
              <span class="form-hint">分钟</span>
            </el-form-item>
            <el-form-item label="IP访问限制">
              <el-switch v-model="accessControl.ipRestriction"></el-switch>
            </el-form-item>
            <el-form-item label="允许的IP范围" v-if="accessControl.ipRestriction">
              <el-input v-model="accessControl.allowedIps" placeholder="多个IP用逗号分隔" type="textarea" rows="3"></el-input>
            </el-form-item>
          </el-form>
        </el-card>
      </div>

      <!-- 密码策略 -->
      <div class="section">
        <h3 class="section-title">密码策略</h3>
        <el-card shadow="hover" class="config-card">
          <el-form :model="passwordPolicy" label-width="150px">
            <el-form-item label="密码最小长度">
              <el-input-number v-model="passwordPolicy.minLength" :min="6" :max="20" :step="1"></el-input-number>
            </el-form-item>
            <el-form-item label="密码复杂度要求">
              <el-checkbox-group v-model="passwordPolicy.complexity">
                <el-checkbox label="uppercase">包含大写字母</el-checkbox>
                <el-checkbox label="lowercase">包含小写字母</el-checkbox>
                <el-checkbox label="numbers">包含数字</el-checkbox>
                <el-checkbox label="symbols">包含特殊字符</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="密码过期时间">
              <el-input-number v-model="passwordPolicy.expiryDays" :min="0" :max="365" :step="1"></el-input-number>
              <span class="form-hint">天 (0表示永不过期)</span>
            </el-form-item>
            <el-form-item label="密码历史记录">
              <el-input-number v-model="passwordPolicy.historySize" :min="0" :max="10" :step="1"></el-input-number>
              <span class="form-hint">个 (0表示不限制)</span>
            </el-form-item>
          </el-form>
        </el-card>
      </div>

      <!-- 安全告警 -->
      <div class="section">
        <h3 class="section-title">安全告警</h3>
        <el-card shadow="hover" class="config-card">
          <el-form :model="securityAlerts" label-width="150px">
            <el-form-item label="启用安全告警">
              <el-switch v-model="securityAlerts.enabled"></el-switch>
            </el-form-item>
            <el-form-item label="告警级别" v-if="securityAlerts.enabled">
              <el-select v-model="securityAlerts.level" placeholder="选择告警级别">
                <el-option label="低" value="low"></el-option>
                <el-option label="中" value="medium"></el-option>
                <el-option label="高" value="high"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="告警通知方式" v-if="securityAlerts.enabled">
              <el-checkbox-group v-model="securityAlerts.notificationMethods">
                <el-checkbox label="email">邮件</el-checkbox>
                <el-checkbox label="sms">短信</el-checkbox>
                <el-checkbox label="system">系统消息</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="告警接收人" v-if="securityAlerts.enabled">
              <el-input v-model="securityAlerts.recipients" placeholder="多个邮箱用逗号分隔" type="textarea" rows="2"></el-input>
            </el-form-item>
          </el-form>
        </el-card>
      </div>

      <!-- 数据加密 -->
      <div class="section">
        <h3 class="section-title">数据加密</h3>
        <el-card shadow="hover" class="config-card">
          <el-form :model="dataEncryption" label-width="150px">
            <el-form-item label="启用数据加密">
              <el-switch v-model="dataEncryption.enabled"></el-switch>
            </el-form-item>
            <el-form-item label="加密算法" v-if="dataEncryption.enabled">
              <el-select v-model="dataEncryption.algorithm" placeholder="选择加密算法">
                <el-option label="AES-256" value="aes256"></el-option>
                <el-option label="RSA-2048" value="rsa2048"></el-option>
                <el-option label="SHA-256" value="sha256"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="加密字段" v-if="dataEncryption.enabled">
              <el-checkbox-group v-model="dataEncryption.encryptedFields">
                <el-checkbox label="password">密码</el-checkbox>
                <el-checkbox label="creditCard">信用卡信息</el-checkbox>
                <el-checkbox label="personalInfo">个人信息</el-checkbox>
                <el-checkbox label="address">地址</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-form>
        </el-card>
      </div>

      <!-- 安全日志 -->
      <div class="section">
        <h3 class="section-title">安全日志</h3>
        <el-card shadow="hover" class="config-card">
          <el-form :model="securityLogging" label-width="150px">
            <el-form-item label="启用安全日志">
              <el-switch v-model="securityLogging.enabled"></el-switch>
            </el-form-item>
            <el-form-item label="日志级别" v-if="securityLogging.enabled">
              <el-select v-model="securityLogging.level" placeholder="选择日志级别">
                <el-option label="调试" value="debug"></el-option>
                <el-option label="信息" value="info"></el-option>
                <el-option label="警告" value="warn"></el-option>
                <el-option label="错误" value="error"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="日志保留时间">
              <el-input-number v-model="securityLogging.retentionDays" :min="1" :max="365" :step="1"></el-input-number>
              <span class="form-hint">天</span>
            </el-form-item>
            <el-form-item label="日志存储位置">
              <el-input v-model="securityLogging.storagePath" placeholder="输入日志存储路径"></el-input>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </el-card>
  </div>
</template>

<script>
export default {
  data() {
    return {
      securityOverview: [
        { key: 'loginAttempts', label: '登录尝试限制', value: '5次/分钟', status: '已启用', statusType: 'success' },
        { key: 'passwordPolicy', label: '密码策略', value: '强', status: '已启用', statusType: 'success' },
        { key: 'dataEncryption', label: '数据加密', value: 'AES-256', status: '已启用', statusType: 'success' },
        { key: 'securityAlerts', label: '安全告警', value: '中级别', status: '已启用', statusType: 'success' },
        { key: 'accessControl', label: '访问控制', value: 'IP限制', status: '已启用', statusType: 'success' },
        { key: 'securityLogging', label: '安全日志', value: '30天', status: '已启用', statusType: 'success' }
      ],
      accessControl: {
        loginAttempts: 5,
        lockoutTime: 30,
        sessionTimeout: 60,
        ipRestriction: true,
        allowedIps: '192.168.1.0/24, 10.0.0.0/8'
      },
      passwordPolicy: {
        minLength: 8,
        complexity: ['uppercase', 'lowercase', 'numbers', 'symbols'],
        expiryDays: 90,
        historySize: 5
      },
      securityAlerts: {
        enabled: true,
        level: 'medium',
        notificationMethods: ['email', 'system'],
        recipients: 'admin@example.com, security@example.com'
      },
      dataEncryption: {
        enabled: true,
        algorithm: 'aes256',
        encryptedFields: ['password', 'creditCard', 'personalInfo']
      },
      securityLogging: {
        enabled: true,
        level: 'info',
        retentionDays: 30,
        storagePath: '/var/log/security'
      }
    }
  },
  methods: {
    saveConfig() {
      this.$message.success('配置保存成功')
    },
    exportConfig() {
      this.$message.success('配置导出成功')
    }
  }
}
</script>

<style scoped>
.security-config {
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

.overview-status {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 10px;
  display: inline-block;
}

.overview-status.success {
  background-color: #f0f9eb;
  color: #67c23a;
  border: 1px solid #e1f3d8;
}

.overview-status.warning {
  background-color: #fdf6ec;
  color: #e6a23c;
  border: 1px solid #faecd8;
}

.overview-status.danger {
  background-color: #fef0f0;
  color: #f56c6c;
  border: 1px solid #fde2e2;
}

.config-card {
  margin-bottom: 20px;
}

.form-hint {
  margin-left: 10px;
  color: #909399;
  font-size: 14px;
}
</style>