<!--
 * 左侧滑动-菜单栏
 *
-->
<template>
  <el-menu :default-openeds="[]" style="height: 100%;"
           background-color="rgb(28,28,28)"
           text-color="#fff"
           :collapse-transition="false"
           :collapse="isCollapse"
           router
  >

    <!-- 标题，图标等   -->
    <div style="height: 60px;margin-left: 30px; line-height: 60px">
      <router-link to="/manage/home">
        <img src="../resource/logo.png" style="width: 40px;position: relative; top: 13px;right: 6px">
      </router-link>
      <span slot="title" style="color: aliceblue;font-size: 16px" v-show="!isCollapse">基于大数据的电商精准营销与风险防控平台</span>
    </div>

    <!-- 主页跳转 -->
    <el-menu-item index="/manage/home">
      <i class="el-icon-house"></i><span slot="title">主页</span>
    </el-menu-item>

    <!-- 前台跳转   -->
    <el-menu-item index="/">
      <i class="el-icon-house"></i><span slot="title">前台</span>
    </el-menu-item>

    <!-- 系统管理菜单栏  -->
    <el-submenu index="2">
      <template slot="title">
        <i class="el-icon-menu"></i><span slot="title">系统管理</span></template>
        <el-submenu v-show="userGroup" index="user">

        <template slot="title">账户相关</template>
          <el-menu-item index="/manage/user" v-if="menuFlags.userMenu">用户管理</el-menu-item>
        </el-submenu>

        <el-submenu v-if="fileGroup" index="file">
          <template slot="title">文件相关</template>
          <el-menu-item index="/manage/file" v-if="menuFlags.fileMenu">文件管理</el-menu-item>
          <el-menu-item index="/manage/avatar" v-if="menuFlags.avatarMenu">头像管理</el-menu-item>
        </el-submenu>

        <el-submenu v-if="GoodGroup" index="good">
          <template slot="title">商城管理</template>
          <el-menu-item index="/manage/category" v-if="menuFlags.categoryMenu">商品分类管理</el-menu-item>
          <el-menu-item index="/manage/carousel" v-if="menuFlags.carouselMenu">轮播图管理</el-menu-item>
          <el-menu-item index="/manage/good" v-if="menuFlags.goodMenu">商品管理</el-menu-item>
          <el-menu-item index="/manage/order" v-if="menuFlags.orderMenu">订单管理</el-menu-item>
        </el-submenu>

      <el-submenu v-if="incomeGroup" index="income">
        <template slot="title">销售额统计</template>
        <el-menu-item index="/manage/incomeChart" v-if="menuFlags.incomeChartMenu">图表分析</el-menu-item>
        <el-menu-item index="/manage/incomeRank" v-if="menuFlags.incomeRankMenu">收入排行榜</el-menu-item>
      </el-submenu>
    </el-submenu>

    <!-- 数据智能菜单栏  -->
    <el-submenu v-if="dataGroup" index="3">
      <template slot="title">
        <i class="el-icon-data-analysis"></i><span slot="title">数据智能</span></template>
        <el-menu-item index="/manage/userPortrait" v-if="menuFlags.userPortraitMenu">用户画像</el-menu-item>
        <el-menu-item index="/manage/recommendation" v-if="menuFlags.recommendationMenu">推荐系统</el-menu-item>
        <el-menu-item index="/manage/dataVisualization" v-if="menuFlags.dataVisualizationMenu">数据可视化</el-menu-item>
        <el-menu-item index="/manage/dataWarehouse" v-if="menuFlags.dataWarehouseMenu">数据仓库</el-menu-item>
        <!-- 以下菜单项已暂时关闭 -->
<!--         
        <el-menu-item index="/manage/riskControl" v-if="menuFlags.riskControlMenu">风险防控</el-menu-item>
        <el-menu-item index="/manage/systemConfig" v-if="menuFlags.systemConfigMenu">系统配置</el-menu-item>
        <el-menu-item index="/manage/dataCollection" v-if="menuFlags.dataCollectionMenu">数据采集</el-menu-item>
        <el-menu-item index="/manage/etlProcess" v-if="menuFlags.etlProcessMenu">ETL流程</el-menu-item>
        <el-menu-item index="/manage/dataMining" v-if="menuFlags.dataMiningMenu">数据挖掘</el-menu-item>
        <el-menu-item index="/manage/marketingChannel" v-if="menuFlags.marketingChannelMenu">营销渠道</el-menu-item>
        <el-menu-item index="/manage/securityConfig" v-if="menuFlags.securityConfigMenu">安全配置</el-menu-item>
        <el-menu-item index="/manage/securityAudit" v-if="menuFlags.securityAuditMenu">安全审计</el-menu-item>
        <el-menu-item index="/manage/privacyProtection" v-if="menuFlags.privacyProtectionMenu">隐私保护</el-menu-item>
        -->
    </el-submenu>
  </el-menu>
</template>

<script>
import request from "@/utils/request";

export default {
  name: "Aside",
  props: {
    isCollapse: Boolean,
  },

  /*初始化数据*/
  data() {
    return {
      role: 'user',
      /*菜单打开状态*/
      menuFlags: {
        userMenu: false,
        fileMenu: false,
        avatarMenu: false,
        goodMenu: false,
        carouselMenu: false,
        orderMenu: false,
        categoryMenu: false,
        incomeChartMenu: false,
        incomeRankMenu: false,
        userPortraitMenu: false,
        recommendationMenu: false,
        riskControlMenu: false,
        dataVisualizationMenu: false,
        systemConfigMenu: false,
        dataCollectionMenu: false,
        etlProcessMenu: false,
        dataWarehouseMenu: false,
        dataMiningMenu: false,
        marketingChannelMenu: false,
        securityConfigMenu: false,
        securityAuditMenu: false,
        privacyProtectionMenu: false,
      }
    }
  },

  computed: {
    userGroup: function () {
      return this.menuFlags.userMenu
    },
    fileGroup: function () {
      return this.menuFlags.fileMenu || this.menuFlags.avatarMenu
    },
    GoodGroup: function () {
      return this.menuFlags.goodMenu || this.menuFlags.orderMenu || this.menuFlags.categoryMenu || this.menuFlags.carouselMenu
    },
    incomeGroup: function () {
      return this.menuFlags.incomeChartMenu || this.menuFlags.incomeRankMenu
    },
    dataGroup: function () {
      return this.menuFlags.userPortraitMenu || this.menuFlags.recommendationMenu || this.menuFlags.dataVisualizationMenu || this.menuFlags.dataWarehouseMenu
      // 以下菜单项标志已包含，需要时可取消注释恢复
      /* || this.menuFlags.riskControlMenu || this.menuFlags.systemConfigMenu || this.menuFlags.dataCollectionMenu || this.menuFlags.etlProcessMenu || this.menuFlags.dataMiningMenu || this.menuFlags.marketingChannelMenu || this.menuFlags.securityConfigMenu || this.menuFlags.securityAuditMenu || this.menuFlags.privacyProtectionMenu */
    }
  },
  created() {
    /*获取用户角色*/
    request.post("http://localhost:8888/role").then(res => {
    //request.post("http://backend:8888/role").then(res => {
      if (res.code === '200') {
        this.role = res.data;
        /*只有管理员有权限*/
        if (this.role === 'admin') {
          this.menuFlags.userMenu = true
          this.menuFlags.fileMenu = true
          this.menuFlags.avatarMenu = true
          this.menuFlags.categoryMenu = true
          this.menuFlags.goodMenu = true
          this.menuFlags.carouselMenu = true
          this.menuFlags.orderMenu = true
          this.menuFlags.incomeChartMenu = true
          this.menuFlags.incomeRankMenu = true
          this.menuFlags.userPortraitMenu = true
          this.menuFlags.recommendationMenu = true
          this.menuFlags.riskControlMenu = true
          this.menuFlags.dataVisualizationMenu = true
          this.menuFlags.systemConfigMenu = true
          this.menuFlags.dataCollectionMenu = true
          this.menuFlags.etlProcessMenu = true
          this.menuFlags.dataWarehouseMenu = true
          this.menuFlags.dataMiningMenu = true
          this.menuFlags.marketingChannelMenu = true
          this.menuFlags.securityConfigMenu = true
          this.menuFlags.securityAuditMenu = true
          this.menuFlags.privacyProtectionMenu = true
        } else if (this.role === 'user') {

        }
      }
    })
  }
}
</script>

