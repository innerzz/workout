# M4 IM 融云接口交付文档

## 接口信息

### 端点
```
GET /api/v1/im/token
```

### 认证
需要 JWT Bearer Token（与现有登录接口一致）

### 请求参数
无（从 JWT Token 中提取用户信息）

### 响应示例

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "userId": "cadb7041-ecc5-4d71-b5df-7d18a6627e16",
    "token": "vC1v50i5qPLKSHgMMzrXakkbg2tdMeXAGO4bbQ2Bmyz1wlAaLVSiRgPqMKf1MTqxuh/BMDFvCSpwSotWqL3ILw==@or9m.cn.rongnav.com;or9m.cn.rongcfg.com",
    "rongCloudCode": 200
  },
  "timestamp": "2025-11-16T18:42:36.517Z"
}
```

### 字段说明

**RongCloudTokenDataDto:**
- `userId`: 用户UUID（与登录用户ID一致）
- `token`: 融云 IM Token（用于初始化融云 SDK）
- `rongCloudCode`: 融云 API 返回码（200表示成功）

## 使用场景

### 前端初始化融云 SDK

```typescript
// 1. 获取融云 Token
const response = await fetch('/api/v1/im/token', {
  headers: {
    Authorization: `Bearer ${accessToken}`
  }
});

const { data } = await response.json();

// 2. 初始化融云 SDK
import RongIMLib from '@rongcloud/imlib-v4';

const im = RongIMLib.init({
  appkey: '3argexb6374ve'  // 生产环境 AppKey
});

// 3. 连接融云服务器
await im.connect({ token: data.token });

console.log('融云连接成功！用户ID:', data.userId);
```

## 业务逻辑

### "Get or Create" 模式

本接口实现了融云官方推荐的 "Get or Create" 逻辑：

1. **用户已注册融云**：直接返回已有 Token（幂等操作）
2. **用户未注册融云**：自动注册并返回新 Token

### 用户注册参数

- `id`: 用户UUID（从JWT Token提取）
- `name`: 用户昵称（从用户表读取，默认 `User_{UUID前8位}`）
- `portrait`: 用户头像URL（默认 `https://via.placeholder.com/150`）

**注意**: 融云 API 要求 `portrait` 字段至少1字节，不能为空字符串。

## 测试用例

### 用例1: 正常获取 Token
```bash
curl -X GET "http://localhost:3000/api/v1/im/token" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**预期结果**: 返回200，包含 userId, token, rongCloudCode

### 用例2: 幂等性测试
```bash
# 第一次请求
curl -X GET "http://localhost:3000/api/v1/im/token" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# 第二次请求（相同用户）
curl -X GET "http://localhost:3000/api/v1/im/token" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**预期结果**: 两次请求返回相同的 token

### 用例3: 未授权测试
```bash
curl -X GET "http://localhost:3000/api/v1/im/token"
```

**预期结果**: 返回401 Unauthorized

## Swagger 文档

接口已集成到 Swagger UI:
```
http://localhost:3000/api
```

在 "M4 - IM" 分组下可以找到完整的接口文档和在线测试。

## 融云配置

### 生产环境凭证
- **App Key**: `3argexb6374ve`
- **App Secret**: `rJfadpAjiWKhV`
- **环境变量**: `.env` 文件中的 `RONGCLOUD_APP_KEY` 和 `RONGCLOUD_APP_SECRET`

### SDK版本
- **后端**: `rongcloud-sdk` (最新版)
- **前端推荐**: `@rongcloud/imlib-v4` 或 `@rongcloud/imlib-v5`

## 技术实现

- **服务**: ImService (`src/modules/im/im.service.ts`)
- **控制器**: ImController (`src/modules/im/im.controller.ts`)
- **融云API**: `User.register()` (幂等操作)
- **错误处理**: 自动捕获融云API错误并返回友好提示

## 已知限制

1. **头像默认值**: 当前用户未设置头像时，使用 `https://via.placeholder.com/150` 作为默认值
2. **昵称默认值**: 用户未设置昵称时，使用 `User_{UUID前8位}` 作为默认值
3. **融云限制**: portrait 字段必须至少1字节，不能为空字符串

## 交付状态

✅ **已完成:**
- ImModule 模块创建
- ImService 核心逻辑（Get or Create）
- ImController 路由和认证
- 真实融云凭证集成
- rongcloud-sdk 依赖安装
- 所有功能测试通过
- Swagger 文档集成

## 错误处理

| 错误码 | HTTP状态 | 说明 | 解决方案 |
|--------|---------|------|---------|
| UNAUTHORIZED | 401 | JWT Token 无效或过期 | 重新登录获取新Token |
| IM_TOKEN_FAILED | 500 | 融云服务异常 | 检查融云服务状态或凭证配置 |

## 联系方式

如有问题，请联系后端开发（小后）。

---
**生成时间**: 2025-11-16
**版本**: S0.P17.1 (M4 IM 交付)
**优先级**: S0 (最高优先级 - @前总阻塞点已解除)
**融云AppKey**: 3argexb6374ve (真实生产凭证)
