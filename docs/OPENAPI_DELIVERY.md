# OpenAPI 契约文档交付说明

## 📄 交付物

### 核心文档
**文件**: `docs/openapi.yaml`
**格式**: OpenAPI 3.0.3 标准规范
**行数**: 1,234 行
**状态**: ✅ 已完成

### 配套文档
1. **API_CONTRACT_CHECKLIST.md** - 完整性验证清单
2. **API_DOCUMENTATION.md** - 详细的API使用文档
3. **QUICK_START.md** - 快速开始指南

## 🎯 契约内容概览

### 接口统计
```
总接口数: 12 个
├── 认证模块 (Auth): 5 个
│   ├── POST /auth/register      - 用户注册
│   ├── POST /auth/login         - 用户登录
│   ├── POST /auth/wechat-login  - 微信登录
│   ├── POST /auth/phone-verify  - 手机验证码验证
│   └── POST /auth/phone-login   - 验证码登录
│
└── 用户管理 (User): 7 个
    ├── GET    /users            - 获取用户列表(分页+过滤)
    ├── POST   /users            - 创建用户(管理员)
    ├── GET    /users/profile    - 获取当前用户信息
    ├── PATCH  /users/profile    - 更新当前用户信息
    ├── GET    /users/{id}       - 获取指定用户
    ├── PATCH  /users/{id}       - 更新指定用户
    └── DELETE /users/{id}       - 删除用户(软删除)
```

### 数据模型
```
DTO定义: 8 个
├── RegisterDto      - 注册请求
├── LoginDto         - 登录请求
├── WechatLoginDto   - 微信登录请求
├── PhoneVerifyDto   - 验证码验证请求
├── PhoneLoginDto    - 验证码登录请求
├── CreateUserDto    - 创建用户请求
├── UpdateUserDto    - 更新用户请求
└── QueryUserDto     - 查询用户请求

实体定义: 1 个
└── User             - 用户实体(19个字段)

响应格式: 4 个
├── SuccessResponse         - 统一成功响应
├── ErrorResponse           - 统一错误响应
├── AuthResponse            - 认证响应
└── PaginatedUserResponse   - 分页响应

枚举类型: 3 个
├── UserRole    - 用户角色(USER/COACH/ADMIN)
├── UserStatus  - 用户状态(ACTIVE/INACTIVE/BANNED)
└── UserGender  - 用户性别(MALE/FEMALE/OTHER)
```

## ✅ 契约要求符合性

### 1. 所有端点和请求方法 ✅
每个接口都明确定义了:
- 完整的路径 (path)
- HTTP 方法 (GET/POST/PATCH/DELETE)
- 操作ID (operationId)
- 标签分类 (tags)

### 2. 精确的请求数据结构 ✅
每个字段都包含:
- **字段名称**: 准确的JSON key
- **数据类型**: string/number/boolean/array/object
- **是否必填**: required 标记
- **验证规则**: pattern/minLength/maxLength/minimum/maximum
- **格式约束**: format (email/phone/date-time等)
- **字段描述**: description
- **示例值**: example

示例:
```yaml
phone:
  type: string
  description: 手机号
  pattern: '^1[3-9]\d{9}$'
  example: "13800138000"
```

### 3. 精确的响应数据结构 ✅
统一的响应格式:
```json
{
  "code": 200,
  "message": "success",
  "data": { ... },
  "timestamp": "2025-11-15T10:30:00.000Z"
}
```

每个响应都定义了:
- 成功响应的完整JSON结构
- data字段的具体类型和内容
- 所有嵌套对象的字段

### 4. 错误码定义 ✅
每个接口都定义了可能的错误响应:
```
400 - Bad Request       - 参数验证失败
401 - Unauthorized      - 未授权/Token无效
403 - Forbidden         - 权限不足
404 - Not Found         - 资源不存在
409 - Conflict          - 资源冲突
500 - Internal Error    - 服务器内部错误
```

错误响应格式:
```json
{
  "code": 400,
  "message": "手机号格式不正确",
  "error": "BadRequestException",
  "path": "/api/v1/auth/register",
  "method": "POST",
  "timestamp": "2025-11-15T10:30:00.000Z"
}
```

### 5. 完整的示例 ✅
每个接口提供:
- **请求示例**: 2-3个不同场景的示例
- **成功响应示例**: 真实的JSON数据
- **错误响应示例**: 各种错误情况

## 🔧 文档使用方式

### 方式1: Swagger UI (推荐)
```bash
# 1. 启动后端服务
cd backend
npm run start:dev

# 2. 访问 Swagger UI
打开浏览器: http://localhost:3000/api-docs

# 3. 文档已自动集成,无需手动导入
```

### 方式2: Swagger Editor 在线验证
```bash
# 1. 访问 https://editor.swagger.io/

# 2. 导入文档
File → Import File → 选择 docs/openapi.yaml

# 3. 查看和测试
左侧编辑器显示YAML源码
右侧显示渲染后的API文档
```

### 方式3: Postman 导入
```bash
# 1. 打开 Postman

# 2. Import → Upload Files → 选择 docs/openapi.yaml

# 3. 自动生成请求集合
所有12个接口自动转换为Postman请求
```

### 方式4: 生成客户端 SDK
```bash
# 安装 OpenAPI Generator
npm install @openapitools/openapi-generator-cli -g

# 生成 TypeScript SDK
openapi-generator-cli generate \
  -i docs/openapi.yaml \
  -g typescript-axios \
  -o client-sdk

# 生成其他语言SDK
# -g java / python / javascript / go / swift / kotlin
```

## 📋 文档维护规范

### 更新流程
当后端新增或修改接口时:

1. **更新代码** - 修改Controller和DTO
2. **更新Swagger注解** - 添加 `@ApiOperation` 等装饰器
3. **重新生成OpenAPI** - 访问 `http://localhost:3000/api-docs-json`
4. **更新文档** - 将JSON转换为YAML并合并到 `openapi.yaml`
5. **验证文档** - 使用 Swagger Editor 验证语法
6. **提交变更** - 与代码一起提交到版本控制

### 验证命令
```bash
# 使用 Redocly CLI 验证
npm install -g @redocly/cli
redocly lint docs/openapi.yaml

# 生成 HTML 文档
redocly build-docs docs/openapi.yaml -o docs/api.html
```

## 🎯 质量保证

### 本文档保证:
- ✅ **标准兼容**: 完全符合 OpenAPI 3.0.3 规范
- ✅ **机器可读**: 可被自动化工具解析和使用
- ✅ **人类可读**: 清晰的描述和示例
- ✅ **完整准确**: 覆盖所有已开发接口
- ✅ **实时同步**: 与实际代码实现一致

### 本文档不是:
- ❌ 口头约定 - 所有内容以标准格式书面记录
- ❌ 内部文档 - 使用国际标准OpenAPI规范
- ❌ 不完整文档 - 包含所有必需的技术细节
- ❌ 过时文档 - 基于最新的代码实现生成

## 📞 技术支持

### 文档相关问题
- **文档位置**: `d:\claude project\workoutPlan\docs\openapi.yaml`
- **验证清单**: `d:\claude project\workoutPlan\docs\API_CONTRACT_CHECKLIST.md`
- **使用指南**: `d:\claude project\workoutPlan\docs\QUICK_START.md`
- **详细文档**: `d:\claude project\workoutPlan\docs\API_DOCUMENTATION.md`

### 在线资源
- OpenAPI 规范: https://swagger.io/specification/
- Swagger Editor: https://editor.swagger.io/
- OpenAPI Generator: https://openapi-generator.tech/

## 🎉 交付确认

**契约文档已完整交付**

- 📄 OpenAPI 3.0.3 标准规范文档
- 🎯 覆盖所有12个已开发接口
- ✅ 包含精确的请求/响应结构
- ✅ 包含完整的错误码定义
- ✅ 包含丰富的示例数据
- ✅ 可直接用于生产环境

**文档有效期**: 长期有效,直到接口发生变更
**维护责任**: 后端开发团队
**更新频率**: 随接口变更实时更新

---

**交付日期**: 2025-11-15
**文档版本**: 1.0.0
**交付状态**: ✅ 完成
