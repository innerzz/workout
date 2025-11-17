# LBS搜索修复 - 快速参考

## 问题描述
前端E2E联调报告：LBS搜索返回 `INVALID_PARAM` 错误或连接被重置。

## 修复状态 ✅ 完成

### 已验证功能
- ✅ 后端服务启动正常
- ✅ 健康检查返回详细状态
- ✅ MOCK模式启用 (`MOCK_LBS_SEARCH=true`)
- ✅ LBS搜索返回200和5个教练数据
- ✅ JWT认证正常
- ✅ TypeScript编译通过

## 快速启动

### 1. 启动后端服务
```bash
cd backend
./start-backend.sh
```

### 2. 验证服务状态
```bash
# 健康检查
curl http://localhost:3000/api/v1/health

# 应该看到: mockMode: "true"
```

### 3. 测试LBS搜索
```bash
# 登录获取Token
TOKEN=$(curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phone":"13800138001","password":"password123"}' \
  | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['accessToken'])")

# 测试搜索
curl -X GET "http://localhost:3000/api/v1/search/coaches/nearby?lat=39.9042&lng=116.4074&radius=5" \
  -H "Authorization: Bearer $TOKEN"

# 应该返回200和5个教练数据
```

## 快速测试脚本
```bash
./test-lbs-fix.sh
```

## 相关文档

### 修复报告
- `FINAL-VERIFICATION-REPORT.md` - 最终验证报告
- `LBS-VERIFICATION-STATUS.md` - 验证状态详情
- `FINAL-E2E-FIX-REPORT.md` - 综合修复报告

### 修复指南
- `LBS-FIX-SUMMARY.md` - 修复总结
- `E2E-LBS-FIX-GUIDE.md` - 联调快速指南

### 脚本工具
- `start-backend.sh` - 后端启动脚本
- `test-lbs-fix.sh` - LBS功能测试脚本

## 环境配置

### .env 关键配置
```env
# MOCK模式配置 - 用于开发环境绕过ES
MOCK_LBS_SEARCH=true  ✅

# Elasticsearch配置 (M3 LBS)
ES_HOST=http://localhost:9200
```

## API端点

### 健康检查
```
GET /api/v1/health
```
返回服务状态、ES状态、IM状态、数据库状态

### LBS搜索
```
GET /api/v1/search/coaches/nearby?lat=39.9042&lng=116.4074&radius=5
Headers: Authorization: Bearer <JWT_TOKEN>
```
返回附近教练列表（MOCK数据）

### 用户认证
```
POST /api/v1/auth/login
Body: {"phone":"13800138001","password":"password123"}
```
返回JWT Token

## 错误码

| 错误码 | HTTP状态 | 含义 | 解决方案 |
|--------|----------|------|----------|
| ES_CONNECTION_ERROR | 400 | ES连接失败 | 启动ES或启用MOCK模式 |
| INVALID_PARAM | 400 | 参数无效 | 检查lat/lng格式 |
| UNAUTHORIZED | 401 | Token无效 | 重新登录 |
| SEARCH_FAILED | 400 | 其他搜索错误 | 查看后端日志 |

## MOCK数据

当 `MOCK_LBS_SEARCH=true` 时，返回5个预设教练:

| ID | 姓名 | 距离 | 评分 | 区划码 |
|----|------|------|------|--------|
| coach-001 | 张教练 | 0.5km | 4.8 | 110101 |
| coach-002 | 李教练 | 1.2km | 4.9 | 110102 |
| coach-005 | 陈教练 | 1.8km | 4.8 | 110108 |
| coach-003 | 王教练 | 2.1km | 4.7 | 110105 |
| coach-004 | 刘教练 | 3.0km | 4.6 | 110106 |

## 故障排除

### 问题1: 连接被重置
**原因**: 服务未完全启动
**解决**: 等待5-10秒后重试

### 问题2: 401 Unauthorized
**原因**: 缺少JWT Token
**解决**: 先调用登录接口获取Token

### 问题3: ES_CONNECTION_ERROR
**原因**: ES未启动但MOCK模式未启用
**解决**: 检查 `.env` 中的 `MOCK_LBS_SEARCH=true`

## 修复变更

### 代码变更
- `src/modules/search/search.service.ts` - 错误处理优化
- `src/app.controller.ts` - 健康检查增强
- `src/modules/search/search.controller.ts` - API文档更新

### 配置变更
- 无配置变更，原配置已正确

### 文档变更
- 新增多个修复报告和指南
- 新增启动和测试脚本

## 验证清单

- [x] 代码编译通过
- [x] 服务启动正常
- [x] 健康检查返回正确状态
- [x] JWT认证正常
- [x] LBS搜索返回MOCK数据
- [x] 错误处理改进
- [x] 文档完善
- [x] 测试脚本可用

## 下一步

1. 前端重新执行E2E联调测试
2. 启动ES服务进行真实数据测试
3. 验证M1→M3完整闭环 (教练审批→LBS搜索)

## 联系

如有问题，请查看详细文档或检查后端日志。

---
**修复完成**: 2025-11-18
**状态**: ✅ 完成并验证
