<template>
  <div class="user-portrait">
    <el-card shadow="hover" class="card">
      <div slot="header" class="card-header">
        <span>用户画像分析</span>
        <el-button type="primary" size="small" class="refresh-btn">
          <i class="el-icon-refresh"></i> 刷新数据
        </el-button>
      </div>

      <!-- 概览统计 -->
      <div class="overview">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <div class="stat-content">
                <div class="stat-value">{{ totalUsers }}</div>
                <div class="stat-label">总用户数</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <div class="stat-content">
                <div class="stat-value">{{ activeUsers }}</div>
                <div class="stat-label">活跃用户</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <div class="stat-content">
                <div class="stat-value">{{ highValueUsers }}%</div>
                <div class="stat-label">高价值用户占比</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <div class="stat-content">
                <div class="stat-value">{{ churnRiskUsers }}%</div>
                <div class="stat-label">流失风险用户占比</div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <!-- 用户细分分析 -->
      <div class="section">
        <h3 class="section-title">用户细分分析</h3>
        <div class="chart-container">
          <el-col :span="12">
            <el-card shadow="hover" class="chart-card">
              <div slot="header" class="chart-header">用户群体分布</div>
              <div class="chart-content">
                <el-table :data="userSegments" style="width: 100%">
                  <el-table-column prop="type" label="用户类型" width="120"></el-table-column>
                  <el-table-column prop="count" label="用户数量"></el-table-column>
                  <el-table-column prop="percentage" label="占比"></el-table-column>
                  <el-table-column prop="description" label="特征描述"></el-table-column>
                </el-table>
              </div>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card shadow="hover" class="chart-card">
              <div slot="header" class="chart-header">用户价值分布</div>
              <div class="chart-content">
                <el-radio-group v-model="valueDistributionType" class="radio-group">
                  <el-radio-button label="消费金额">消费金额</el-radio-button>
                  <el-radio-button label="购买频次">购买频次</el-radio-button>
                  <el-radio-button label="最近购买">最近购买</el-radio-button>
                </el-radio-group>
                <div id="valueDistributionChart" class="chart"></div>
              </div>
            </el-card>
          </el-col>
        </div>
      </div>

      <!-- 用户特征分析 -->
      <div class="section">
        <h3 class="section-title">用户特征分析</h3>
        <div class="chart-container">
          <el-col :span="12">
            <el-card shadow="hover" class="chart-card">
              <div slot="header" class="chart-header">购买能力分析</div>
              <div class="chart-content">
                <div id="purchasePowerChart" class="chart"></div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card shadow="hover" class="chart-card">
              <div slot="header" class="chart-header">品牌偏好分析</div>
              <div class="chart-content">
                <div id="brandPreferenceChart" class="chart"></div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card shadow="hover" class="chart-card">
              <div slot="header" class="chart-header">消费周期分析</div>
              <div class="chart-content">
                <div id="consumptionCycleChart" class="chart"></div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card shadow="hover" class="chart-card">
              <div slot="header" class="chart-header">价格敏感度分析</div>
              <div class="chart-content">
                <div id="priceSensitivityChart" class="chart"></div>
              </div>
            </el-card>
          </el-col>
        </div>
      </div>

      <!-- 用户标签体系 -->
      <div class="section">
        <h3 class="section-title">用户标签体系</h3>
        <el-card shadow="hover" class="tag-card">
          <div class="tag-container">
            <div class="tag-group">
              <h4>基本属性标签</h4>
              <el-tag v-for="tag in basicTags" :key="tag" class="tag">{{ tag }}</el-tag>
            </div>
            <div class="tag-group">
              <h4>行为标签</h4>
              <el-tag v-for="tag in behaviorTags" :key="tag" class="tag">{{ tag }}</el-tag>
            </div>
            <div class="tag-group">
              <h4>偏好标签</h4>
              <el-tag v-for="tag in preferenceTags" :key="tag" class="tag">{{ tag }}</el-tag>
            </div>
            <div class="tag-group">
              <h4>价值标签</h4>
              <el-tag v-for="tag in valueTags" :key="tag" class="tag">{{ tag }}</el-tag>
            </div>
          </div>
        </el-card>
      </div>
    </el-card>
  </div>
</template>

<script>
import { userProfileApi } from '@/api'

export default {
  data() {
    return {
      totalUsers: 0,
      activeUsers: 0,
      highValueUsers: 0,
      churnRiskUsers: 0,
      userSegments: [],
      valueDistributionType: '消费金额',
      basicTags: [],
      behaviorTags: [],
      preferenceTags: [],
      valueTags: []
    }
  },
  mounted() {
    this.initCharts()
    this.loadUserData()
  },
  methods: {
    initCharts() {
      console.log('初始化图表')
    },
    loadUserData() {
      console.log('开始加载用户画像数据...');
      userProfileApi.getUserProfile(1).then(res => {
        console.log('用户画像API响应:', res);
        if (res.code === '200') {
          const data = res.data;
          console.log('用户画像数据:', data);
          
          if (data) {
            this.currentUserId = data.userId || 1;
            this.currentSegment = data.segment || '未知用户';
            
            if (data.features) {
              try {
                const features = JSON.parse(data.features);
                this.purchasePower = features.purchasePower || '普通';
                this.consumptionCycle = features.consumptionCycle || '未知';
                this.brandPreference = features.brandPreference || '无';
              } catch (e) {
                console.error('解析features失败:', e);
              }
            }
            
            if (data.tags) {
              try {
                const tags = JSON.parse(data.tags);
                this.basicTags = tags.VIP ? ['VIP用户', '高价值', '活跃用户'] : ['普通用户'];
                this.behaviorTags = tags.loyal ? ['忠实用户', '复购率高', '活跃度高'] : ['普通用户'];
                this.preferenceTags = ['品牌偏好', '品质敏感'];
                this.valueTags = tags.VIP ? ['高价值', '忠实用户'] : ['中价值'];
              } catch (e) {
                console.error('解析tags失败:', e);
                this.setDefaultTags();
              }
            } else {
              this.setDefaultTags();
            }
          }
          console.log('用户画像数据加载成功');
        } else {
          console.error('请求失败:', res.msg);
          this.setDefaultData();
        }
      }).catch(error => {
        console.error('获取用户画像数据失败:', error);
        this.setDefaultData();
      })
    },
    setDefaultTags() {
      this.basicTags = ['新用户', '老用户', '男性', '女性', '年轻用户', '中年用户', '高学历', '低学历'];
      this.behaviorTags = ['高频购买', '低频购买', '浏览多购买少', '收藏达人', '评价活跃', '沉默用户'];
      this.preferenceTags = ['品牌偏好', '性价比偏好', '时尚潮流', '实用主义', '价格敏感', '品质敏感'];
      this.valueTags = ['高价值', '中价值', '低价值', '潜在价值', '流失风险', '忠实用户'];
    },
    setDefaultData() {
      this.totalUsers = 12580;
      this.activeUsers = 8760;
      this.highValueUsers = 23.5;
      this.churnRiskUsers = 15.2;
      this.userSegments = [
        { type: '高价值用户', count: 2960, percentage: '23.5%', description: '消费金额高，购买频次高' },
        { type: '潜力用户', count: 4100, percentage: '32.6%', description: '消费增长快，活跃度高' },
        { type: '普通用户', count: 3820, percentage: '30.4%', description: '消费稳定，活跃度一般' },
        { type: '流失风险用户', count: 1900, percentage: '15.2%', description: '近期活跃度低，消费下降' },
        { type: '休眠用户', count: 500, percentage: '4.0%', description: '长期未活跃，需要唤醒' }
      ];
      this.setDefaultTags();
    }
  }
}
</script>

<style scoped>
.user-portrait {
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
  color: #409EFF;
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

.radio-group {
  margin-bottom: 20px;
}

.tag-card {
  margin-top: 20px;
}

.tag-container {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.tag-group {
  flex: 1;
  min-width: 200px;
}

.tag-group h4 {
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 10px;
  color: #303133;
}

.tag {
  margin: 5px;
  cursor: pointer;
}
</style>