<template>
  <div class="data-mining">
    <el-card shadow="hover" class="card">
      <div slot="header" class="card-header">
        <span>数据挖掘结果</span>
        <div class="header-actions">
          <el-button type="primary" size="small" @click="exportReport">
            <i class="el-icon-download"></i> 导出报告
          </el-button>
        </div>
      </div>

      <!-- 关联规则分析 -->
      <div class="section">
        <h3 class="section-title">关联规则分析</h3>
        <el-card shadow="hover" class="rule-card">
          <div class="rule-header">
            <el-select v-model="ruleType" placeholder="选择规则类型" class="rule-select">
              <el-option label="商品关联" value="product"></el-option>
              <el-option label="用户行为关联" value="behavior"></el-option>
              <el-option label="时间关联" value="time"></el-option>
            </el-select>
          </div>
          <el-table :data="associationRules" style="width: 100%">
            <el-table-column prop="ruleId" label="规则ID" width="100"></el-table-column>
            <el-table-column prop="antecedent" label="前项"></el-table-column>
            <el-table-column prop="consequent" label="后项"></el-table-column>
            <el-table-column prop="support" label="支持度" width="100"></el-table-column>
            <el-table-column prop="confidence" label="置信度" width="100"></el-table-column>
            <el-table-column prop="lift" label="提升度" width="100"></el-table-column>
          </el-table>
        </el-card>
      </div>

      <!-- 用户偏好挖掘 -->
      <div class="section">
        <h3 class="section-title">用户偏好挖掘</h3>
        <div class="preference-container">
          <el-col :span="12">
            <el-card shadow="hover" class="preference-card">
              <div slot="header" class="preference-header">商品偏好</div>
              <div class="chart-content">
                <div id="productPreferenceChart" class="chart"></div>
              </div>
              <el-table :data="productPreferences" style="width: 100%" class="preference-table">
                <el-table-column prop="productId" label="商品ID" width="120"></el-table-column>
                <el-table-column prop="productName" label="商品名称"></el-table-column>
                <el-table-column prop="preferenceScore" label="偏好评分" width="120"></el-table-column>
              </el-table>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card shadow="hover" class="preference-card">
              <div slot="header" class="preference-header">类别偏好</div>
              <div class="chart-content">
                <div id="categoryPreferenceChart" class="chart"></div>
              </div>
              <el-table :data="categoryPreferences" style="width: 100%" class="preference-table">
                <el-table-column prop="categoryId" label="类别ID" width="120"></el-table-column>
                <el-table-column prop="categoryName" label="类别名称"></el-table-column>
                <el-table-column prop="preferenceScore" label="偏好评分" width="120"></el-table-column>
              </el-table>
            </el-card>
          </el-col>
        </div>
      </div>

      <!-- 预测模型结果 -->
      <div class="section">
        <h3 class="section-title">预测模型结果</h3>
        <el-card shadow="hover" class="model-card">
          <div class="model-header">
            <el-select v-model="modelType" placeholder="选择模型类型" class="model-select">
              <el-option label="购买预测" value="purchase"></el-option>
              <el-option label="流失预测" value="churn"></el-option>
              <el-option label="价值预测" value="value"></el-option>
            </el-select>
          </div>
          <div class="model-result">
            <el-col :span="12">
              <div class="model-stats">
                <h4>模型性能指标</h4>
                <el-descriptions :column="2" border>
                  <el-descriptions-item label="准确率">{{ modelMetrics.accuracy }}</el-descriptions-item>
                  <el-descriptions-item label="精确率">{{ modelMetrics.precision }}</el-descriptions-item>
                  <el-descriptions-item label="召回率">{{ modelMetrics.recall }}</el-descriptions-item>
                  <el-descriptions-item label="F1分数">{{ modelMetrics.f1Score }}</el-descriptions-item>
                </el-descriptions>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="chart-content">
                <div id="modelPerformanceChart" class="chart"></div>
              </div>
            </el-col>
          </div>
          <el-table :data="predictionResults" style="width: 100%" class="prediction-table">
            <el-table-column prop="userId" label="用户ID" width="120"></el-table-column>
            <el-table-column prop="prediction" label="预测结果"></el-table-column>
            <el-table-column prop="probability" label="概率" width="100"></el-table-column>
            <el-table-column prop="actual" label="实际结果" width="100"></el-table-column>
            <el-table-column prop="status" label="预测状态" width="100">
              <template slot-scope="scope">
                <el-tag :type="scope.row.status === 'correct' ? 'success' : 'danger'">{{ scope.row.statusText }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>

      <!-- 数据挖掘报告 -->
      <div class="section">
        <h3 class="section-title">数据挖掘报告</h3>
        <el-card shadow="hover" class="report-card">
          <div class="report-header">
            <h4>数据挖掘报告摘要</h4>
            <el-button type="primary" size="small" @click="viewFullReport">查看完整报告</el-button>
          </div>
          <div class="report-content">
            <p><strong>报告生成时间：</strong>2026-04-24 10:00:00</p>
            <p><strong>数据范围：</strong>2026-01-01 至 2026-04-23</p>
            <p><strong>分析目标：</strong>识别用户购买行为模式，预测用户购买意向，挖掘商品关联关系</p>
            <p><strong>主要发现：</strong></p>
            <ul>
              <li>用户购买行为呈现明显的时间规律，周末购买率较高</li>
              <li>商品A和商品B存在强关联关系，购买A的用户中有85%也会购买B</li>
              <li>年轻用户对时尚类商品偏好度较高，中年用户对实用类商品偏好度较高</li>
              <li>购买预测模型准确率达到89.5%，可以有效预测用户购买意向</li>
            </ul>
            <p><strong>建议措施：</strong></p>
            <ul>
              <li>基于商品关联关系优化商品摆放和推荐策略</li>
              <li>针对不同年龄段用户制定差异化营销策略</li>
              <li>利用预测模型对高购买意向用户进行精准营销</li>
            </ul>
          </div>
        </el-card>
      </div>

      <!-- 报告详情对话框 -->
      <el-dialog title="完整数据挖掘报告" :visible.sync="reportDialogVisible" width="800px" height="600px">
        <div class="full-report">
          <el-scrollbar style="height: 500px;">
            <div class="report-section">
              <h3>1. 报告概述</h3>
              <p>本报告基于2026年第一季度的用户行为数据和交易数据，通过数据挖掘技术分析用户购买行为模式、商品关联关系和用户偏好特征，为营销决策提供数据支持。</p>
            </div>
            <div class="report-section">
              <h3>2. 数据描述</h3>
              <p>本次分析使用的数据包括：</p>
              <ul>
                <li>用户基本信息：12,580条记录</li>
                <li>交易数据：8,540条记录</li>
                <li>用户行为数据：156,230条记录</li>
                <li>商品信息：3,240条记录</li>
              </ul>
            </div>
            <div class="report-section">
              <h3>3. 分析方法</h3>
              <p>采用以下数据挖掘方法：</p>
              <ul>
                <li>关联规则分析（Apriori算法）</li>
                <li>聚类分析（K-means算法）</li>
                <li>分类预测（随机森林算法）</li>
                <li>协同过滤推荐算法</li>
              </ul>
            </div>
            <div class="report-section">
              <h3>4. 详细发现</h3>
              <p>4.1 商品关联关系</p>
              <p>通过关联规则分析，发现以下强关联商品组合：</p>
              <ul>
                <li>商品A → 商品B（支持度：0.35，置信度：0.85，提升度：2.3）</li>
                <li>商品C → 商品D（支持度：0.28，置信度：0.78，提升度：1.9）</li>
              </ul>
              <p>4.2 用户偏好分析</p>
              <p>基于聚类分析，将用户分为以下几类：</p>
              <ul>
                <li>高价值用户（23.5%）：消费金额高，购买频次高</li>
                <li>潜力用户（32.6%）：消费增长快，活跃度高</li>
                <li>普通用户（30.4%）：消费稳定，活跃度一般</li>
                <li>流失风险用户（15.2%）：近期活跃度低，消费下降</li>
              </ul>
              <p>4.3 预测模型结果</p>
              <p>购买预测模型性能指标：</p>
              <ul>
                <li>准确率：89.5%</li>
                <li>精确率：87.2%</li>
                <li>召回率：91.8%</li>
                <li>F1分数：89.4%</li>
              </ul>
            </div>
            <div class="report-section">
              <h3>5. 结论与建议</h3>
              <p>5.1 结论</p>
              <ul>
                <li>用户购买行为具有明显的时间和品类偏好</li>
                <li>商品之间存在强关联关系，可以利用这些关系优化销售策略</li>
                <li>预测模型可以有效识别高购买意向用户</li>
              </ul>
              <p>5.2 建议</p>
              <ul>
                <li>基于商品关联关系，优化商品推荐和捆绑销售策略</li>
                <li>针对不同用户群体制定差异化营销策略</li>
                <li>利用预测模型对高购买意向用户进行精准营销</li>
                <li>定期更新模型，提高预测准确性</li>
              </ul>
            </div>
          </el-scrollbar>
        </div>
        <span slot="footer" class="dialog-footer">
          <el-button @click="reportDialogVisible = false">关闭</el-button>
          <el-button type="primary" @click="downloadReport">下载报告</el-button>
        </span>
      </el-dialog>
    </el-card>
  </div>
</template>

<script>
export default {
  data() {
    return {
      reportDialogVisible: false,
      ruleType: 'product',
      modelType: 'purchase',
      associationRules: [
        { ruleId: 'RULE001', antecedent: '商品A', consequent: '商品B', support: '0.35', confidence: '0.85', lift: '2.3' },
        { ruleId: 'RULE002', antecedent: '商品C', consequent: '商品D', support: '0.28', confidence: '0.78', lift: '1.9' },
        { ruleId: 'RULE003', antecedent: '商品E', consequent: '商品F', support: '0.22', confidence: '0.72', lift: '1.7' },
        { ruleId: 'RULE004', antecedent: '商品G', consequent: '商品H', support: '0.18', confidence: '0.68', lift: '1.5' },
        { ruleId: 'RULE005', antecedent: '商品I', consequent: '商品J', support: '0.15', confidence: '0.65', lift: '1.4' }
      ],
      productPreferences: [
        { productId: 'P001', productName: '智能手机', preferenceScore: '0.92' },
        { productId: 'P002', productName: '笔记本电脑', preferenceScore: '0.88' },
        { productId: 'P003', productName: '无线耳机', preferenceScore: '0.85' },
        { productId: 'P004', productName: '智能手表', preferenceScore: '0.78' },
        { productId: 'P005', productName: '平板电脑', preferenceScore: '0.75' }
      ],
      categoryPreferences: [
        { categoryId: 'C001', categoryName: '电子产品', preferenceScore: '0.88' },
        { categoryId: 'C002', categoryName: '服装鞋包', preferenceScore: '0.75' },
        { categoryId: 'C003', categoryName: '家居用品', preferenceScore: '0.68' },
        { categoryId: 'C004', categoryName: '食品饮料', preferenceScore: '0.65' },
        { categoryId: 'C005', categoryName: '美妆护肤', preferenceScore: '0.62' }
      ],
      modelMetrics: {
        accuracy: '89.5%',
        precision: '87.2%',
        recall: '91.8%',
        f1Score: '89.4%'
      },
      predictionResults: [
        { userId: 'U001', prediction: '购买', probability: '0.95', actual: '购买', status: 'correct', statusText: '正确' },
        { userId: 'U002', prediction: '购买', probability: '0.88', actual: '购买', status: 'correct', statusText: '正确' },
        { userId: 'U003', prediction: '不购买', probability: '0.92', actual: '不购买', status: 'correct', statusText: '正确' },
        { userId: 'U004', prediction: '购买', probability: '0.75', actual: '不购买', status: 'incorrect', statusText: '错误' },
        { userId: 'U005', prediction: '不购买', probability: '0.85', actual: '购买', status: 'incorrect', statusText: '错误' }
      ]
    }
  },
  methods: {
    exportReport() {
      this.$message.success('报告导出成功')
    },
    viewFullReport() {
      this.reportDialogVisible = true
    },
    downloadReport() {
      this.$message.success('报告下载成功')
      this.reportDialogVisible = false
    }
  }
}
</script>

<style scoped>
.data-mining {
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

.rule-card,
.model-card,
.report-card {
  margin-bottom: 20px;
}

.rule-header,
.model-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.rule-select,
.model-select {
  width: 150px;
}

.preference-container {
  display: flex;
  gap: 20px;
}

.preference-card {
  flex: 1;
  margin-bottom: 20px;
}

.preference-header {
  font-size: 14px;
  font-weight: bold;
}

.chart-content {
  padding: 20px;
  margin-bottom: 20px;
}

.chart {
  height: 200px;
  background-color: #f9f9f9;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;
}

.preference-table,
.prediction-table {
  margin-top: 20px;
}

.model-result {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.model-stats {
  flex: 1;
}

.model-stats h4 {
  margin: 0 0 15px 0;
  font-size: 14px;
  font-weight: bold;
}

.report-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.report-header h4 {
  margin: 0;
  font-size: 16px;
  font-weight: bold;
}

.report-content {
  line-height: 1.6;
}

.report-content p {
  margin: 10px 0;
}

.report-content ul {
  margin: 10px 0 10px 20px;
}

.full-report {
  padding: 20px 0;
}

.report-section {
  margin-bottom: 30px;
}

.report-section h3 {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 15px;
}

.report-section p {
  margin: 10px 0;
}

.report-section ul {
  margin: 10px 0 10px 20px;
}
</style>