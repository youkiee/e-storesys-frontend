<template>
  <div class="privacy-protection">
    <el-card shadow="hover" class="card">
      <div slot="header" class="card-header">
        <span>隐私保护设置</span>
        <div class="header-actions">
          <el-button type="primary" size="small" @click="saveSettings">
            <i class="el-icon-check"></i> 保存设置
          </el-button>
          <el-button type="warning" size="small" @click="exportSettings">
            <i class="el-icon-download"></i> 导出设置
          </el-button>
        </div>
      </div>

      <!-- 隐私设置概览 -->
      <div class="section">
        <h3 class="section-title">隐私设置概览</h3>
        <div class="overview-container">
          <el-col :span="6" v-for="item in privacyOverview" :key="item.key" class="overview-card">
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

      <!-- 隐私政策管理 -->
      <div class="section">
        <h3 class="section-title">隐私政策管理</h3>
        <el-card shadow="hover" class="config-card">
          <el-form :model="privacyPolicy" label-width="150px">
            <el-form-item label="隐私政策版本">
              <el-input v-model="privacyPolicy.version" placeholder="输入版本号"></el-input>
            </el-form-item>
            <el-form-item label="生效日期">
              <el-date-picker v-model="privacyPolicy.effectiveDate" type="date" placeholder="选择生效日期"></el-date-picker>
            </el-form-item>
            <el-form-item label="隐私政策内容">
              <el-input v-model="privacyPolicy.content" placeholder="输入隐私政策内容" type="textarea" rows="5"></el-input>
            </el-form-item>
            <el-form-item label="同意方式">
              <el-radio-group v-model="privacyPolicy.consentType">
                <el-radio label="click">点击同意</el-radio>
                <el-radio label="scroll">滚动同意</el-radio>
                <el-radio label="check">勾选同意</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-form>
        </el-card>
      </div>

      <!-- 数据访问控制 -->
      <div class="section">
        <h3 class="section-title">数据访问控制</h3>
        <el-card shadow="hover" class="config-card">
          <el-form :model="dataAccess" label-width="150px">
            <el-form-item label="数据访问权限">
              <el-checkbox-group v-model="dataAccess.permissions">
                <el-checkbox label="read">读取权限</el-checkbox>
                <el-checkbox label="write">写入权限</el-checkbox>
                <el-checkbox label="delete">删除权限</el-checkbox>
                <el-checkbox label="export">导出权限</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="数据访问日志">
              <el-switch v-model="dataAccess.logging"></el-switch>
            </el-form-item>
            <el-form-item label="访问频率限制">
              <el-input-number v-model="dataAccess.rateLimit" :min="1" :max="1000" :step="1"></el-input-number>
              <span class="form-hint">次/分钟</span>
            </el-form-item>
            <el-form-item label="敏感数据保护">
              <el-switch v-model="dataAccess.sensitiveProtection"></el-switch>
            </el-form-item>
            <el-form-item label="敏感数据字段" v-if="dataAccess.sensitiveProtection">
              <el-checkbox-group v-model="dataAccess.sensitiveFields">
                <el-checkbox label="name">姓名</el-checkbox>
                <el-checkbox label="idCard">身份证号</el-checkbox>
                <el-checkbox label="phone">手机号</el-checkbox>
                <el-checkbox label="email">邮箱</el-checkbox>
                <el-checkbox label="address">地址</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-form>
        </el-card>
      </div>

      <!-- 用户数据管理 -->
      <div class="section">
        <h3 class="section-title">用户数据管理</h3>
        <el-card shadow="hover" class="config-card">
          <el-form :model="userData" label-width="150px">
            <el-form-item label="数据保留期限">
              <el-input-number v-model="userData.retentionDays" :min="0" :max="3650" :step="30"></el-input-number>
              <span class="form-hint">天 (0表示永久保留)</span>
            </el-form-item>
            <el-form-item label="自动删除">
              <el-switch v-model="userData.autoDelete"></el-switch>
            </el-form-item>
            <el-form-item label="数据导出功能">
              <el-switch v-model="userData.exportEnabled"></el-switch>
            </el-form-item>
            <el-form-item label="数据删除功能">
              <el-switch v-model="userData.deleteEnabled"></el-switch>
            </el-form-item>
            <el-form-item label="数据 anonymization">
              <el-switch v-model="userData.anonymization"></el-switch>
            </el-form-item>
            <el-form-item label="anonymization 字段" v-if="userData.anonymization">
              <el-checkbox-group v-model="userData.anonymizeFields">
                <el-checkbox label="name">姓名</el-checkbox>
                <el-checkbox label="idCard">身份证号</el-checkbox>
                <el-checkbox label="phone">手机号</el-checkbox>
                <el-checkbox label="email">邮箱</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-form>
        </el-card>
      </div>

      <!-- 隐私合规 -->
      <div class="section">
        <h3 class="section-title">隐私合规</h3>
        <el-card shadow="hover" class="config-card">
          <el-form :model="privacyCompliance" label-width="150px">
            <el-form-item label="合规标准">
              <el-checkbox-group v-model="privacyCompliance.standards">
                <el-checkbox label="gdpr">GDPR</el-checkbox>
                <el-checkbox label="ccpa">CCPA</el-checkbox>
                <el-checkbox label="pipa">PIPA</el-checkbox>
                <el-checkbox label="other">其他</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="Cookie 同意">
              <el-switch v-model="privacyCompliance.cookieConsent"></el-switch>
            </el-form-item>
            <el-form-item label="Cookie 类型" v-if="privacyCompliance.cookieConsent">
              <el-checkbox-group v-model="privacyCompliance.cookieTypes">
                <el-checkbox label="necessary">必要 Cookie</el-checkbox>
                <el-checkbox label="functional">功能 Cookie</el-checkbox>
                <el-checkbox label="analytics">分析 Cookie</el-checkbox>
                <el-checkbox label="marketing">营销 Cookie</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="隐私通知">
              <el-switch v-model="privacyCompliance.notification"></el-switch>
            </el-form-item>
            <el-form-item label="隐私影响评估">
              <el-button type="primary" size="small" @click="runPrivacyImpactAssessment">运行评估</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>

      <!-- 隐私影响评估对话框 -->
      <el-dialog title="隐私影响评估" :visible.sync="assessmentDialogVisible" width="800px">
        <div class="assessment-result">
          <h4>评估结果</h4>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="评估时间">{{ assessmentResult.timestamp }}</el-descriptions-item>
            <el-descriptions-item label="合规状态">{{ assessmentResult.statusText }}</el-descriptions-item>
            <el-descriptions-item label="风险等级">{{ assessmentResult.riskLevel }}</el-descriptions-item>
            <el-descriptions-item label="建议数量">{{ assessmentResult.recommendations.length }}</el-descriptions-item>
          </el-descriptions>
          <h4>风险评估</h4>
          <el-table :data="assessmentResult.risks" style="width: 100%">
            <el-table-column prop="riskId" label="风险ID" width="100"></el-table-column>
            <el-table-column prop="description" label="风险描述"></el-table-column>
            <el-table-column prop="level" label="风险等级" width="100">
              <template slot-scope="scope">
                <el-tag :type="scope.row.level === 'high' ? 'danger' : scope.row.level === 'medium' ? 'warning' : 'info'">{{ scope.row.levelText }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
          <h4>建议措施</h4>
          <el-table :data="assessmentResult.recommendations" style="width: 100%">
            <el-table-column prop="id" label="建议ID" width="100"></el-table-column>
            <el-table-column prop="description" label="建议内容"></el-table-column>
            <el-table-column prop="priority" label="优先级" width="100">
              <template slot-scope="scope">
                <el-tag :type="scope.row.priority === 'high' ? 'danger' : scope.row.priority === 'medium' ? 'warning' : 'info'">{{ scope.row.priorityText }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <span slot="footer" class="dialog-footer">
          <el-button @click="assessmentDialogVisible = false">关闭</el-button>
          <el-button type="primary" @click="exportAssessment">导出评估报告</el-button>
        </span>
      </el-dialog>
    </el-card>
  </div>
</template>

<script>
export default {
  data() {
    return {
      assessmentDialogVisible: false,
      privacyOverview: [
        { key: 'privacyPolicy', label: '隐私政策', value: '版本 1.2', status: '已生效', statusType: 'success' },
        { key: 'dataRetention', label: '数据保留', value: '90天', status: '已配置', statusType: 'success' },
        { key: 'cookieConsent', label: 'Cookie同意', value: '已启用', status: '已配置', statusType: 'success' },
        { key: 'dataExport', label: '数据导出', value: '已启用', status: '已配置', statusType: 'success' },
        { key: 'dataDelete', label: '数据删除', value: '已启用', status: '已配置', statusType: 'success' },
        { key: 'complianceStatus', label: '合规状态', value: 'GDPR', status: '已合规', statusType: 'success' }
      ],
      privacyPolicy: {
        version: '1.2',
        effectiveDate: '2026-01-01',
        content: '本隐私政策描述了我们如何收集、使用、存储和保护您的个人数据...',
        consentType: 'click'
      },
      dataAccess: {
        permissions: ['read', 'write', 'export'],
        logging: true,
        rateLimit: 100,
        sensitiveProtection: true,
        sensitiveFields: ['name', 'idCard', 'phone', 'email', 'address']
      },
      userData: {
        retentionDays: 90,
        autoDelete: true,
        exportEnabled: true,
        deleteEnabled: true,
        anonymization: true,
        anonymizeFields: ['name', 'idCard', 'phone', 'email']
      },
      privacyCompliance: {
        standards: ['gdpr', 'ccpa'],
        cookieConsent: true,
        cookieTypes: ['necessary', 'functional', 'analytics'],
        notification: true
      },
      assessmentResult: {
        timestamp: '2026-04-24 10:00:00',
        status: 'compliant',
        statusText: '合规',
        riskLevel: '低',
        risks: [
          { riskId: 'R001', description: 'Cookie 同意机制需要优化', level: 'low', levelText: '低' },
          { riskId: 'R002', description: '数据保留期限需要明确', level: 'medium', levelText: '中' }
        ],
        recommendations: [
          { id: 'R001', description: '更新 Cookie 同意机制，提供更详细的选项', priority: 'medium', priorityText: '中' },
          { id: 'R002', description: '在隐私政策中明确数据保留期限', priority: 'high', priorityText: '高' },
          { id: 'R003', description: '定期进行隐私影响评估', priority: 'low', priorityText: '低' }
        ]
      }
    }
  },
  methods: {
    saveSettings() {
      this.$message.success('设置保存成功')
    },
    exportSettings() {
      this.$message.success('设置导出成功')
    },
    runPrivacyImpactAssessment() {
      this.assessmentDialogVisible = true
    },
    exportAssessment() {
      this.$message.success('评估报告导出成功')
      this.assessmentDialogVisible = false
    }
  }
}
</script>

<style scoped>
.privacy-protection {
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

.assessment-result h4 {
  margin: 20px 0 10px 0;
  font-size: 16px;
  font-weight: bold;
}
</style>