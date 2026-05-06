# 在线商城系统后端API接口文档

## 1. 文档概述

本文档详细描述了在线商城系统后端的API接口，旨在帮助前端开发人员理解和使用后端接口，确保前端代码能够正常运行。

### 1.1 基础信息

- **API基础路径**：`http://36.103.236.126:8888/api`
- **请求方法**：GET、POST、PUT、DELETE
- **响应格式**：JSON
- **认证方式**：JWT Token（在请求头中添加 `Authorization: Bearer {token}`）

### 1.2 响应格式

所有API响应均采用统一格式：

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {...}
}
```

- `code`：状态码，200表示成功，其他表示失败
- `message`：响应消息
- `data`：响应数据

## 2. 数据仓库与处理模块

### 2.1 数据采集管理

#### 2.1.1 创建采集任务
- **接口路径**：`/data/collection/task`
- **请求方法**：POST
- **请求参数**：
  | 参数名 | 类型 | 必填 | 说明 |
  |--------|------|------|------|
  | name | String | 是 | 任务名称 |
  | type | String | 是 | 采集类型（database/log/api） |
  | source | String | 是 | 数据源地址 |
  | schedule | String | 是 | 调度表达式（Cron） |
  | enabled | Boolean | 是 | 是否启用 |

- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "任务创建成功",
    "data": {
      "id": 1,
      "name": "用户行为数据采集",
      "type": "log",
      "source": "/var/log/user_behavior.log",
      "schedule": "0 */5 * * * ?",
      "enabled": true,
      "createTime": "2026-04-24 10:00:00"
    }
  }
  ```

#### 2.1.2 获取采集任务列表
- **接口路径**：`/data/collection/tasks`
- **请求方法**：GET
- **请求参数**：
  | 参数名 | 类型 | 必填 | 说明 |
  |--------|------|------|------|
  | page | Integer | 否 | 页码，默认1 |
  | size | Integer | 否 | 每页大小，默认10 |

- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "获取成功",
    "data": {
      "total": 2,
      "items": [
        {
          "id": 1,
          "name": "用户行为数据采集",
          "type": "log",
          "source": "/var/log/user_behavior.log",
          "schedule": "0 */5 * * * ?",
          "enabled": true,
          "createTime": "2026-04-24 10:00:00"
        },
        {
          "id": 2,
          "name": "商品数据采集",
          "type": "database",
          "source": "jdbc:mysql://localhost:3306/DB_OnlineStoreSys",
          "schedule": "0 0 * * * ?",
          "enabled": true,
          "createTime": "2026-04-24 10:30:00"
        }
      ]
    }
  }
  ```

#### 2.1.3 手动触发采集任务
- **接口路径**：`/data/collection/task/{id}/trigger`
- **请求方法**：POST
- **请求参数**：路径参数 `id`（任务ID）
- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "任务触发成功",
    "data": {
      "taskId": 1,
      "status": "running"
    }
  }
  ```

### 2.2 ETL流程管理

#### 2.2.1 配置ETL流程
- **接口路径**：`/data/etl/process`
- **请求方法**：POST
- **请求参数**：
  | 参数名 | 类型 | 必填 | 说明 |
  |--------|------|------|------|
  | name | String | 是 | 流程名称 |
  | source | String | 是 | 数据源 |
  | target | String | 是 | 目标数据存储 |
  | steps | JSONArray | 是 | ETL步骤配置 |

- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "流程配置成功",
    "data": {
      "id": 1,
      "name": "用户行为数据ETL",
      "source": "kafka:user-behavior",
      "target": "hive:ods.user_behavior",
      "steps": [
        {
          "type": "clean",
          "config": {
            "removeNull": true,
            "normalize": true
          }
        },
        {
          "type": "transform",
          "config": {
            "mapping": {
              "userId": "user_id",
              "action": "action_type"
            }
          }
        }
      ],
      "createTime": "2026-04-24 11:00:00"
    }
  }
  ```

#### 2.2.2 获取ETL执行日志
- **接口路径**：`/data/etl/logs/{processId}`
- **请求方法**：GET
- **请求参数**：路径参数 `processId`（流程ID）
- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "获取成功",
    "data": [
      {
        "id": 1,
        "processId": 1,
        "level": "INFO",
        "message": "ETL流程开始执行",
        "timestamp": "2026-04-24 11:05:00"
      },
      {
        "id": 2,
        "processId": 1,
        "level": "INFO",
        "message": "数据清洗完成",
        "timestamp": "2026-04-24 11:05:30"
      },
      {
        "id": 3,
        "processId": 1,
        "level": "INFO",
        "message": "ETL流程执行完成",
        "timestamp": "2026-04-24 11:06:00"
      }
    ]
  }
  ```

### 2.3 数据仓库监控

#### 2.3.1 获取数据仓库状态
- **接口路径**：`/data/warehouse/status`
- **请求方法**：GET
- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "获取成功",
    "data": {
      "layers": [
        {
          "name": "ODS",
          "size": "10GB",
          "tableCount": 5,
          "lastUpdated": "2026-04-24 10:00:00"
        },
        {
          "name": "DWD",
          "size": "5GB",
          "tableCount": 8,
          "lastUpdated": "2026-04-24 10:30:00"
        },
        {
          "name": "DWS",
          "size": "2GB",
          "tableCount": 10,
          "lastUpdated": "2026-04-24 11:00:00"
        },
        {
          "name": "ADS",
          "size": "1GB",
          "tableCount": 15,
          "lastUpdated": "2026-04-24 11:30:00"
        }
      ],
      "totalSize": "18GB",
      "totalTables": 38
    }
  }
  ```

## 3. 用户画像与数据挖掘模块

### 3.1 用户画像管理

#### 3.1.1 获取用户画像
- **接口路径**：`/user/profile/{userId}`
- **请求方法**：GET
- **请求参数**：路径参数 `userId`（用户ID）
- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "获取成功",
    "data": {
      "userId": 1,
      "segment": "高价值用户",
      "features": {
        "age": 25,
        "gender": "male",
        "totalPurchaseAmount": 12000.0,
        "avgOrderAmount": 800.0,
        "purchaseFrequency": 15,
        "loginFrequency": 20,
        "brandPreference": {
          "Apple": 5,
          "Samsung": 3,
          "Xiaomi": 2
        }
      },
      "tags": {
        "高价值": true,
        "潜力": false,
        "流失风险": false,
        "价格敏感": false,
        "活跃": true
      },
      "updateTime": "2026-04-24 12:00:00"
    }
  }
  ```

#### 3.1.2 更新用户画像
- **接口路径**：`/user/profile/{userId}`
- **请求方法**：PUT
- **请求参数**：路径参数 `userId`（用户ID）
- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "更新成功",
    "data": {
      "userId": 1,
      "segment": "高价值用户",
      "updateTime": "2026-04-24 12:30:00"
    }
  }
  ```

### 3.2 用户细分管理

#### 3.2.1 获取用户细分结果
- **接口路径**：`/user/segmentation`
- **请求方法**：GET
- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "获取成功",
    "data": [
      {
        "segment": "高价值用户",
        "count": 1500,
        "percentage": 12.0,
        "特征": {
          "平均消费": "800元",
          "购买频率": "15次/月",
          "活跃度": "高"
        }
      },
      {
        "segment": "潜力用户",
        "count": 3000,
        "percentage": 24.0,
        "特征": {
          "平均消费": "400元",
          "购买频率": "8次/月",
          "活跃度": "中"
        }
      },
      {
        "segment": "普通用户",
        "count": 7000,
        "percentage": 56.0,
        "特征": {
          "平均消费": "200元",
          "购买频率": "3次/月",
          "活跃度": "中"
        }
      },
      {
        "segment": "流失风险用户",
        "count": 1000,
        "percentage": 8.0,
        "特征": {
          "平均消费": "100元",
          "购买频率": "1次/月",
          "活跃度": "低"
        }
      }
    ]
  }
  ```

### 3.3 数据挖掘结果

#### 3.3.1 获取关联规则
- **接口路径**：`/data/mining/association`
- **请求方法**：GET
- **请求参数**：
  | 参数名 | 类型 | 必填 | 说明 |
  |--------|------|------|------|
  | limit | Integer | 否 | 返回数量，默认10 |

- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "获取成功",
    "data": [
      {
        "antecedent": ["手机", "手机壳"],
        "consequent": ["钢化膜"],
        "confidence": 0.9,
        "support": 0.3
      },
      {
        "antecedent": ["笔记本电脑"],
        "consequent": ["鼠标", "键盘"],
        "confidence": 0.8,
        "support": 0.25
      }
    ]
  }
  ```

## 4. 数据安全与隐私保护模块

### 4.1 安全配置

#### 4.1.1 获取安全配置
- **接口路径**：`/security/config`
- **请求方法**：GET
- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "获取成功",
    "data": {
      "encryption": {
        "enabled": true,
        "algorithm": "AES-256"
      },
      "desensitization": {
        "phone": true,
        "idCard": true,
        "name": true,
        "email": true
      },
      "authentication": {
        "jwtExpiration": 3600,
        "passwordPolicy": {
          "minLength": 8,
          "requireUppercase": true,
          "requireLowercase": true,
          "requireDigit": true,
          "requireSpecial": true
        }
      }
    }
  }
  ```

#### 4.1.2 更新安全配置
- **接口路径**：`/security/config`
- **请求方法**：PUT
- **请求参数**：
  | 参数名 | 类型 | 必填 | 说明 |
  |--------|------|------|------|
  | encryption | JSONObject | 否 | 加密配置 |
  | desensitization | JSONObject | 否 | 脱敏配置 |
  | authentication | JSONObject | 否 | 认证配置 |

- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "更新成功",
    "data": {
      "encryption": {
        "enabled": true,
        "algorithm": "AES-256"
      },
      "desensitization": {
        "phone": true,
        "idCard": true,
        "name": true,
        "email": true
      },
      "authentication": {
        "jwtExpiration": 7200,
        "passwordPolicy": {
          "minLength": 8,
          "requireUppercase": true,
          "requireLowercase": true,
          "requireDigit": true,
          "requireSpecial": true
        }
      }
    }
  }
  ```

### 4.2 安全审计日志

#### 4.2.1 获取操作日志
- **接口路径**：`/security/logs/operation`
- **请求方法**：GET
- **请求参数**：
  | 参数名 | 类型 | 必填 | 说明 |
  |--------|------|------|------|
  | page | Integer | 否 | 页码，默认1 |
  | size | Integer | 否 | 每页大小，默认10 |
  | userId | Long | 否 | 用户ID |
  | operation | String | 否 | 操作类型 |
  | startTime | String | 否 | 开始时间（yyyy-MM-dd HH:mm:ss） |
  | endTime | String | 否 | 结束时间（yyyy-MM-dd HH:mm:ss） |

- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "获取成功",
    "data": {
      "total": 3,
      "items": [
        {
          "id": 1,
          "userId": 1,
          "operation": "login",
          "target": "/api/user/login",
          "ip": "192.168.1.1",
          "result": true,
          "operateTime": "2026-04-24 13:00:00"
        },
        {
          "id": 2,
          "userId": 1,
          "operation": "create",
          "target": "/api/good",
          "ip": "192.168.1.1",
          "result": true,
          "operateTime": "2026-04-24 13:05:00"
        },
        {
          "id": 3,
          "userId": 2,
          "operation": "update",
          "target": "/api/user/profile",
          "ip": "192.168.1.2",
          "result": false,
          "operateTime": "2026-04-24 13:10:00"
        }
      ]
    }
  }
  ```

#### 4.2.2 获取异常日志
- **接口路径**：`/security/logs/exception`
- **请求方法**：GET
- **请求参数**：
  | 参数名 | 类型 | 必填 | 说明 |
  |--------|------|------|------|
  | page | Integer | 否 | 页码，默认1 |
  | size | Integer | 否 | 每页大小，默认10 |
  | startTime | String | 否 | 开始时间（yyyy-MM-dd HH:mm:ss） |
  | endTime | String | 否 | 结束时间（yyyy-MM-dd HH:mm:ss） |

- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "获取成功",
    "data": {
      "total": 2,
      "items": [
        {
          "id": 1,
          "userId": 2,
          "operation": "update",
          "target": "/api/user/profile",
          "ip": "192.168.1.2",
          "errorMessage": "权限不足",
          "exceptionTime": "2026-04-24 13:10:00"
        },
        {
          "id": 2,
          "userId": 3,
          "operation": "login",
          "target": "/api/user/login",
          "ip": "192.168.1.3",
          "errorMessage": "密码错误",
          "exceptionTime": "2026-04-24 13:15:00"
        }
      ]
    }
  }
  ```

## 5. 精准营销与推荐模块

### 5.1 营销策略管理

#### 5.1.1 创建营销策略
- **接口路径**：`/marketing/strategy`
- **请求方法**：POST
- **请求参数**：
  | 参数名 | 类型 | 必填 | 说明 |
  |--------|------|------|------|
  | name | String | 是 | 策略名称 |
  | type | String | 是 | 策略类型（coupon/full_reduction） |
  | details | JSONObject | 是 | 策略详情 |
  | startTime | String | 是 | 开始时间（yyyy-MM-dd HH:mm:ss） |
  | endTime | String | 是 | 结束时间（yyyy-MM-dd HH:mm:ss） |

- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "策略创建成功",
    "data": {
      "id": 1,
      "name": "新人优惠券",
      "type": "coupon",
      "details": {
        "couponType": "cash",
        "value": 50,
        "minSpend": 200
      },
      "startTime": "2026-04-24 00:00:00",
      "endTime": "2026-05-24 23:59:59",
      "status": "active"
    }
  }
  ```

#### 5.1.2 获取营销策略列表
- **接口路径**：`/marketing/strategies`
- **请求方法**：GET
- **请求参数**：
  | 参数名 | 类型 | 必填 | 说明 |
  |--------|------|------|------|
  | page | Integer | 否 | 页码，默认1 |
  | size | Integer | 否 | 每页大小，默认10 |
  | status | String | 否 | 状态（active/inactive） |

- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "获取成功",
    "data": {
      "total": 2,
      "items": [
        {
          "id": 1,
          "name": "新人优惠券",
          "type": "coupon",
          "details": {
            "couponType": "cash",
            "value": 50,
            "minSpend": 200
          },
          "startTime": "2026-04-24 00:00:00",
          "endTime": "2026-05-24 23:59:59",
          "status": "active"
        },
        {
          "id": 2,
          "name": "满减活动",
          "type": "full_reduction",
          "details": {
            "thresholds": [100, 200, 500],
            "discounts": [10, 30, 100]
          },
          "startTime": "2026-04-20 00:00:00",
          "endTime": "2026-04-30 23:59:59",
          "status": "active"
        }
      ]
    }
  }
  ```

#### 5.1.3 获取定向营销策略
- **接口路径**：`/marketing/strategy/targeted/{userId}`
- **请求方法**：GET
- **请求参数**：路径参数 `userId`（用户ID）
- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "获取成功",
    "data": [
      {
        "id": 1,
        "name": "新人优惠券",
        "type": "coupon",
        "details": {
          "couponType": "cash",
          "value": 50,
          "minSpend": 200
        },
        "startTime": "2026-04-24 00:00:00",
        "endTime": "2026-05-24 23:59:59",
        "status": "active"
      },
      {
        "id": 3,
        "name": "高价值用户专享",
        "type": "coupon",
        "details": {
          "couponType": "discount",
          "value": 0.8,
          "minSpend": 500
        },
        "startTime": "2026-04-24 00:00:00",
        "endTime": "2026-04-30 23:59:59",
        "status": "active"
      }
    ]
  }
  ```

### 5.2 个性化推荐

#### 5.2.1 获取商品推荐
- **接口路径**：`/recommend/goods/{userId}`
- **请求方法**：GET
- **请求参数**：
  | 参数名 | 类型 | 必填 | 说明 |
  |--------|------|------|------|
  | userId | Long | 是 | 用户ID |
  | limit | Integer | 否 | 返回数量，默认10 |

- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "获取成功",
    "data": [
      {
        "id": 1,
        "name": "iPhone 13",
        "price": 5999,
        "category": "手机",
        "image": "https://example.com/iphone13.jpg",
        "score": 0.95
      },
      {
        "id": 2,
        "name": "AirPods Pro",
        "price": 1999,
        "category": "配件",
        "image": "https://example.com/airpods.jpg",
        "score": 0.90
      },
      {
        "id": 3,
        "name": "MacBook Pro",
        "price": 9999,
        "category": "电脑",
        "image": "https://example.com/macbook.jpg",
        "score": 0.85
      }
    ]
  }
  ```

### 5.3 营销渠道管理

#### 5.3.1 发送营销消息
- **接口路径**：`/marketing/notification`
- **请求方法**：POST
- **请求参数**：
  | 参数名 | 类型 | 必填 | 说明 |
  |--------|------|------|------|
  | userIds | JSONArray | 是 | 用户ID列表 |
  | title | String | 是 | 消息标题 |
  | content | String | 是 | 消息内容 |
  | type | String | 是 | 消息类型 |
  | channel | String | 是 | 发送渠道（inapp/push/sms/email） |

- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "消息发送成功",
    "data": {
      "totalUsers": 100,
      "successCount": 98,
      "failCount": 2,
      "messageId": "msg_20260424140000"
    }
  }
  ```

## 6. 风险识别与防控模块

### 6.1 实时交易监控

#### 6.1.1 评估交易风险
- **接口路径**：`/risk/assessment`
- **请求方法**：POST
- **请求参数**：
  | 参数名 | 类型 | 必填 | 说明 |
  |--------|------|------|------|
  | orderId | Long | 是 | 订单ID |
  | userId | Long | 是 | 用户ID |
  | amount | Double | 是 | 交易金额 |
  | paymentMethod | String | 是 | 支付方式 |
  | deviceInfo | JSONObject | 否 | 设备信息 |

- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "评估成功",
    "data": {
      "orderId": 1,
      "userId": 1,
      "amount": 1000.0,
      "riskScore": 30,
      "riskLevel": "low",
      "recommendation": "正常交易",
      "assessmentTime": "2026-04-24 14:30:00"
    }
  }
  ```

### 6.2 欺诈检测

#### 6.2.1 检测交易欺诈
- **接口路径**：`/risk/fraud/detect`
- **请求方法**：POST
- **请求参数**：
  | 参数名 | 类型 | 必填 | 说明 |
  |--------|------|------|------|
  | orderId | Long | 是 | 订单ID |
  | userId | Long | 是 | 用户ID |
  | amount | Double | 是 | 交易金额 |
  | paymentMethod | String | 是 | 支付方式 |

- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "检测成功",
    "data": {
      "orderId": 1,
      "userId": 1,
      "amount": 1000.0,
      "isBrushing": false,
      "isCashOut": false,
      "isAbnormal": false,
      "isFraud": false,
      "detectionReport": "交易正常，未检测到欺诈行为",
      "detectionTime": "2026-04-24 14:45:00"
    }
  }
  ```

### 6.3 风险预警

#### 6.3.1 获取风险预警列表
- **接口路径**：`/risk/alerts`
- **请求方法**：GET
- **请求参数**：
  | 参数名 | 类型 | 必填 | 说明 |
  |--------|------|------|------|
  | page | Integer | 否 | 页码，默认1 |
  | size | Integer | 否 | 每页大小，默认10 |
  | level | String | 否 | 预警级别（low/medium/high） |
  | status | String | 否 | 状态（unprocessed/processed） |

- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "获取成功",
    "data": {
      "total": 2,
      "items": [
        {
          "id": 1,
          "orderId": 2,
          "userId": 3,
          "amount": 5000.0,
          "riskScore": 85,
          "riskLevel": "high",
          "message": "交易金额异常，可能存在套现风险",
          "status": "unprocessed",
          "createTime": "2026-04-24 15:00:00"
        },
        {
          "id": 2,
          "userId": 4,
          "message": "用户登录异常，可能存在盗号风险",
          "riskLevel": "medium",
          "status": "processed",
          "createTime": "2026-04-24 14:30:00",
          "processTime": "2026-04-24 14:40:00"
        }
      ]
    }
  }
  ```

## 7. 系统管理与可视化模块

### 7.1 系统配置管理

#### 7.1.1 获取系统配置
- **接口路径**：`/system/config`
- **请求方法**：GET
- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "获取成功",
    "data": {
      "maxUserSessionTimeout": 3600,
      "maxFileUploadSize": 31457280,
      "enableRecommend": true,
      "riskScoreThreshold": 75,
      "logRetentionDays": 30
    }
  }
  ```

#### 7.1.2 更新系统配置
- **接口路径**：`/system/config`
- **请求方法**：PUT
- **请求参数**：
  | 参数名 | 类型 | 必填 | 说明 |
  |--------|------|------|------|
  | maxUserSessionTimeout | Integer | 否 | 最大用户会话超时时间（秒） |
  | maxFileUploadSize | Long | 否 | 最大文件上传大小（字节） |
  | enableRecommend | Boolean | 否 | 是否启用推荐算法 |
  | riskScoreThreshold | Integer | 否 | 风险评分阈值 |
  | logRetentionDays | Integer | 否 | 日志保留天数 |

- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "更新成功",
    "data": {
      "maxUserSessionTimeout": 7200,
      "maxFileUploadSize": 31457280,
      "enableRecommend": true,
      "riskScoreThreshold": 75,
      "logRetentionDays": 30
    }
  }
  ```

### 7.2 服务器监控

#### 7.2.1 获取服务器状态
- **接口路径**：`/system/server/status`
- **请求方法**：GET
- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "获取成功",
    "data": {
      "memory": {
        "heapUsed": 1024000000,
        "heapMax": 4096000000,
        "nonHeapUsed": 256000000,
        "nonHeapMax": 512000000
      },
      "systemLoad": 0.5,
      "uptime": 86400000,
      "threadCount": 50
    }
  }
  ```

### 7.3 数据可视化

#### 7.3.1 获取数据大屏数据
- **接口路径**：`/system/dashboard`
- **请求方法**：GET
- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "获取成功",
    "data": {
      "sales": {
        "dates": ["2026-04-18", "2026-04-19", "2026-04-20", "2026-04-21", "2026-04-22", "2026-04-23", "2026-04-24"],
        "sales": [25000, 30000, 28000, 35000, 32000, 38000, 40000],
        "orders": [120, 140, 135, 160, 150, 170, 180]
      },
      "users": {
        "totalUsers": 12500,
        "newUsers": 250,
        "activeUsers": 8500,
        "userGrowthRate": 12.5,
        "userTypes": ["高价值用户", "潜力用户", "普通用户", "流失风险用户"],
        "userCounts": [1500, 3000, 7000, 1000]
      },
      "products": {
        "totalProducts": 5000,
        "hotProducts": 100,
        "outOfStock": 50,
        "categories": ["电子产品", "服装", "食品", "家居用品", "美妆"],
        "categorySales": [250000, 180000, 120000, 90000, 70000]
      },
      "risk": {
        "totalTransactions": 1500,
        "highRiskTransactions": 15,
        "mediumRiskTransactions": 45,
        "lowRiskTransactions": 1440,
        "fraudDetectionRate": 98.5,
        "riskDates": ["2026-04-18", "2026-04-19", "2026-04-20", "2026-04-21", "2026-04-22", "2026-04-23", "2026-04-24"],
        "riskScores": [35, 32, 30, 28, 31, 29, 33]
      },
      "marketing": {
        "totalCampaigns": 20,
        "activeCampaigns": 5,
        "campaignROI": 250,
        "clickThroughRate": 3.5,
        "channels": ["站内信", "APP推送", "短信", "邮件"],
        "channelEffectiveness": [85, 75, 60, 45]
      },
      "timestamp": 1714000000000
    }
  }
  ```

## 8. 通用接口

### 8.1 用户认证

#### 8.1.1 用户登录
- **接口路径**：`/user/login`
- **请求方法**：POST
- **请求参数**：
  | 参数名 | 类型 | 必填 | 说明 |
  |--------|------|------|------|
  | username | String | 是 | 用户名 |
  | password | String | 是 | 密码 |

- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "登录成功",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": 1,
        "username": "admin",
        "role": "admin"
      }
    }
  }
  ```

#### 8.1.2 用户注册
- **接口路径**：`/user/register`
- **请求方法**：POST
- **请求参数**：
  | 参数名 | 类型 | 必填 | 说明 |
  |--------|------|------|------|
  | username | String | 是 | 用户名 |
  | password | String | 是 | 密码 |
  | email | String | 是 | 邮箱 |
  | phone | String | 是 | 手机号 |

- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "注册成功",
    "data": {
      "id": 2,
      "username": "user1",
      "email": "user1@example.com",
      "phone": "13800138000"
    }
  }
  ```

### 8.2 文件上传

#### 8.2.1 上传文件
- **接口路径**：`/file/upload`
- **请求方法**：POST
- **请求参数**：表单数据 `file`（文件）
- **响应示例**：
  ```json
  {
    "code": 200,
    "message": "上传成功",
    "data": {
      "url": "http://36.103.236.126:8888/file/123456.jpg",
      "filename": "123456.jpg",
      "size": 102400
    }
  }
  ```

## 9. 错误码说明

| 错误码 | 描述 |
|--------|------|
| 200 | 操作成功 |
| 400 | 请求参数错误 |
| 401 | 未授权，需要登录 |
| 403 | 权限不足 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |
| 501 | 服务未实现 |
| 502 | 网关错误 |
| 503 | 服务不可用 |
| 504 | 网关超时 |

## 10. 接口版本管理

| 版本 | 发布日期 | 变更内容 |
|------|----------|----------|
| v1.0 | 2026-04-24 | 初始版本 |

## 11. 注意事项

1. 所有API接口都需要在请求头中添加 `Authorization: Bearer {token}` 进行认证（登录和注册接口除外）。
2. 接口返回的时间格式均为 `yyyy-MM-dd HH:mm:ss`。
3. 接口参数中的日期时间格式也需要使用 `yyyy-MM-dd HH:mm:ss`。
4. 对于分页接口，默认页码为1，默认每页大小为10。
5. 对于需要权限的接口，需要确保用户具有相应的权限。
6. 所有接口都支持CORS跨域请求。
7. 接口调用频率限制：每个IP每分钟最多调用60次。

## 12. 联系方式

如果在使用API过程中遇到问题，请联系：
- 后端开发：[姓名]
- 邮箱：[邮箱地址]
- 电话：[电话号码]
