# 快速开始指南

本指南将帮助你快速启动健身APP后端服务并测试API。

## 📋 前置要求

确保你的系统已安装:
- Node.js >= 18
- Docker Desktop (推荐)
- 或者 PostgreSQL 15 + Redis 7

## 🚀 5分钟快速启动

### 方案1: 使用Docker (推荐)

1. **启动所有服务**
```bash
cd workoutPlan
docker-compose up -d
```

2. **等待服务启动** (约30秒)

3. **访问API文档**
打开浏览器访问: http://localhost:3000/api-docs

4. **测试API**
使用Swagger UI直接测试,或继续阅读下面的测试步骤。

### 方案2: 本地开发

1. **启动数据库**
```bash
docker-compose up -d postgres redis
```

2. **安装依赖**
```bash
cd backend
npm install
```

3. **配置环境变量**
```bash
cp .env.example .env
# 编辑.env文件,确保以下配置正确:
# DB_HOST=localhost
# DB_PORT=5432
# JWT_SECRET=your-secret-key
```

4. **启动服务**
```bash
npm run start:dev
```

5. **访问服务**
- API: http://localhost:3000/api/v1
- Swagger文档: http://localhost:3000/api-docs

## 🧪 API测试流程

### 步骤1: 用户注册

**请求:**
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "13800138000",
    "password": "Password123",
    "nickname": "测试用户"
  }'
```

**响应:**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "token_type": "Bearer",
    "expires_in": 604800,
    "user": {
      "id": "uuid",
      "phone": "13800138000",
      "nickname": "测试用户",
      "role": "USER"
    }
  }
}
```

**保存token**: 复制响应中的 `access_token`,后续请求需要使用。

### 步骤2: 用户登录

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "13800138000",
    "password": "Password123"
  }'
```

### 步骤3: 获取当前用户信息

```bash
curl -X GET http://localhost:3000/api/v1/users/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 步骤4: 更新用户信息

```bash
curl -X PATCH http://localhost:3000/api/v1/users/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "nickname": "新昵称",
    "city": "北京"
  }'
```

## 🎯 使用Swagger UI测试

1. **打开Swagger UI**
   访问: http://localhost:3000/api-docs

2. **注册并获取Token**
   - 找到 `认证` 分组
   - 点击 `POST /auth/register`
   - 点击 `Try it out`
   - 填入请求参数
   - 点击 `Execute`
   - 复制响应中的 `access_token`

3. **设置认证**
   - 点击页面右上角的 `Authorize` 按钮
   - 在弹出框中输入: `Bearer YOUR_ACCESS_TOKEN`
   - 点击 `Authorize`
   - 点击 `Close`

4. **测试其他接口**
   - 现在可以测试任何需要认证的接口
   - 所有请求会自动带上Authorization header

## 📱 使用Postman测试

1. **导入Collection**
   - 打开Postman
   - 点击 `Import`
   - 选择 `docs/API_DOCUMENTATION.md` 中的Postman Collection JSON
   - 或者直接访问 http://localhost:3000/api-docs-json 获取OpenAPI规范

2. **设置环境变量**
   - 创建新环境
   - 添加变量:
     - `base_url`: http://localhost:3000/api/v1
     - `jwt_token`: (留空,登录后自动填充)

3. **测试流程**
   - 运行 `用户注册` 请求
   - 复制返回的 `access_token` 到环境变量 `jwt_token`
   - 运行其他需要认证的请求

## 🔍 检查服务状态

### 检查后端服务
```bash
curl http://localhost:3000/api/v1
# 应该返回: Cannot GET /api/v1 (正常,因为没有根路由)
```

### 检查Swagger
```bash
curl http://localhost:3000/api-docs
# 应该返回HTML页面
```

### 检查数据库连接
```bash
docker exec -it postgres psql -U workout_user -d workout_db -c "SELECT version();"
```

### 检查Redis连接
```bash
docker exec -it redis redis-cli ping
# 应该返回: PONG
```

## 🎨 Swagger UI功能

### 可用功能:
- ✅ **交互式测试**: 直接在浏览器中测试所有API
- ✅ **参数验证**: 自动提示必填字段和数据类型
- ✅ **示例响应**: 查看每个接口的响应示例
- ✅ **认证管理**: 统一管理JWT Token
- ✅ **导出OpenAPI**: 导出为OpenAPI 3.0规范

### 使用技巧:
1. **查看所有接口**: 点击分组名称展开/折叠
2. **测试接口**: 点击 `Try it out` → 填写参数 → `Execute`
3. **查看示例**: 每个接口都有请求/响应示例
4. **筛选接口**: 使用顶部的搜索框快速查找
5. **持久化Token**: Swagger会记住你的认证信息

## 🐛 常见问题

### Q1: 端口已被占用
```
Error: listen EADDRINUSE: address already in use :::3000
```
**解决方案:**
- 修改 `.env` 文件中的 `PORT=3001`
- 或者停止占用3000端口的程序

### Q2: 数据库连接失败
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
**解决方案:**
```bash
# 检查Docker是否运行
docker ps

# 如果没有,启动Docker服务
docker-compose up -d postgres redis
```

### Q3: Token无效
```
{
  "code": 401,
  "message": "用户不存在"
}
```
**解决方案:**
- 检查Token是否过期(有效期7天)
- 确保Token格式正确: `Bearer eyJhbG...`
- 重新登录获取新Token

### Q4: Swagger页面404
确保:
1. 服务已启动
2. 访问正确的URL: http://localhost:3000/api-docs
3. 检查控制台是否有错误

## 📚 下一步

- 📖 阅读 [完整API文档](API_DOCUMENTATION.md)
- 🏗️ 查看 [项目架构说明](PROJECT_OVERVIEW.md)
- 🔧 了解 [开发指南](DEVELOPMENT_GUIDE.md)
- 🗄️ 学习 [数据库设计](DATABASE.md)

## 🎉 成功标志

如果你看到以下输出,说明服务启动成功:

```
🚀 应用程序正在运行在: http://localhost:3000
📚 API文档地址: http://localhost:3000/api-docs
🔗 API前缀: http://localhost:3000/api/v1
```

祝你使用愉快! 🎊
