# E2E联调快速修复指南 (LBS搜索问题)

## 问题描述

根据前端E2E联调报告，LBS搜索接口返回 `INVALID_PARAM` 错误，后端提示ES可能未启动。

## 已修复的问题

### 1. 优化错误处理 (SearchService)
- ✅ 更清晰的ES连接错误提示
- ✅ 明确区分参数验证错误和ES连接错误
- ✅ 添加详细的错误说明和解决方案

### 2. 增强健康检查 (AppController)
- ✅ 新增 `/api/v1/health` 端点，返回详细的服务状态
- ✅ 包含ES连接状态 (host, mockMode)
- ✅ 包含IM服务状态
- ✅ 包含数据库状态

### 3. 改进API文档 (SearchController)
- ✅ 更新描述，明确MOCK模式支持
- ✅ 添加错误处理说明
- ✅ 更新400错误响应说明

## 当前环境配置

```env
# .env (开发环境)
MOCK_LBS_SEARCH=true  # ← 关键: 启用MOCK模式返回模拟数据
ES_HOST=http://localhost:9200
```

**注意**: 当前环境已启用 `MOCK_LBS_SEARCH=true`，应该返回模拟数据而非连接ES。

## 联调步骤 (更新)

### 步骤1: 检查服务健康状态
```bash
GET http://192.168.1.16:3000/api/v1/health
```

期望响应:
```json
{
  "status": "ok",
  "services": {
    "elasticsearch": {
      "status": "unhealthy",  // ES未启动
      "host": "http://localhost:9200",
      "mockMode": true        // ← 重要: 显示MOCK模式已启用
    }
  }
}
```

### 步骤2: 重新测试LBS搜索
```bash
GET http://192.168.1.16:3000/api/v1/search/coaches/nearby?lat=39.9042&lng=116.4074&radius=5
Headers: Authorization: Bearer <JWT_TOKEN>
```

期望响应 (200):
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "items": [
      {
        "id": "coach-001",
        "realName": "张教练",
        "bio": "专业健身教练，5年教学经验...",
        "rating": 4.8,
        "reviewCount": 128,
        "distance": 0.5,
        "areaCode": "110101"
      }
      // ... 更多教练数据
    ],
    "total": 5,
    "page": 1,
    "limit": 20
  },
  "timestamp": "2025-11-18T..."
}
```

## 如果仍返回400错误

### 错误1: INVALID_PARAM
**原因**: 参数验证失败
**解决**: 确保参数格式正确
- lat: -90 到 90 之间的数字
- lng: -180 到 180 之间的数字
- radius: 0.1 到 50 之间的数字 (可选，默认5)

### 错误2: ES_CONNECTION_ERROR
**原因**: ES连接被拒绝
**解决**:
1. 检查环境变量 `MOCK_LBS_SEARCH` 是否为 `true`
2. 或者启动ES服务: `docker-compose up -d elasticsearch`

### 错误3: SEARCH_FAILED
**原因**: 其他未知错误
**解决**: 查看后端日志获取详细错误信息

## MOCK数据说明

当 `MOCK_LBS_SEARCH=true` 时，搜索接口返回5个预设教练数据:

1. 张教练 - 距离0.5km, 评分4.8, 128评价
2. 李教练 - 距离1.2km, 评分4.9, 95评价
3. 王教练 - 距离2.1km, 评分4.7, 87评价
4. 刘教练 - 距离3.0km, 评分4.6, 63评价
5. 陈教练 - 距离1.8km, 评分4.8, 112评价

所有数据基于北京地区 (lat=39.9042, lng=116.4074)。

## 关闭MOCK模式 (生产环境)

如需使用真实的ES数据:

```bash
# .env
MOCK_LBS_SEARCH=false
ES_HOST=http://your-es-host:9200

# 然后重启服务
npm run start:dev
```

## 总结

已完成的修复:
1. ✅ 改进错误处理和日志记录
2. ✅ 增强健康检查端点
3. ✅ 更新API文档
4. ✅ 明确MOCK模式支持

**下一步**: 重新执行E2E联调测试，验证LBS搜索功能正常工作。
