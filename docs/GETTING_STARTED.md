# 快速开始指南

本文档将帮助您快速启动健身APP项目。

## 前置要求

确保您的开发环境已安装:
- Node.js >= 18.x
- Docker & Docker Compose (推荐)
- PostgreSQL >= 15 (如果不使用Docker)
- Redis >= 7 (如果不使用Docker)

## 方式一: 使用 Docker (推荐)

### 1. 启动所有服务

```bash
# 在项目根目录执行
docker-compose up -d
```

这将启动以下服务:
- PostgreSQL (端口 5432)
- Redis (端口 6379)
- Backend API (端口 3000)
- pgAdmin (端口 5050)

### 2. 查看服务状态

```bash
docker-compose ps
```

### 3. 查看日志

```bash
# 查看所有服务日志
docker-compose logs -f

# 查看特定服务日志
docker-compose logs -f backend
```

### 4. 访问服务

- API服务: http://localhost:3000
- API健康检查: http://localhost:3000/api/v1/health
- pgAdmin: http://localhost:5050 (admin@workout.com / admin)

### 5. 停止服务

```bash
docker-compose down
```

## 方式二: 本地开发

### 1. 安装后端依赖

```bash
cd backend
npm install
```

### 2. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件,配置数据库连接等信息
```

### 3. 启动数据库

使用Docker启动PostgreSQL和Redis:

```bash
docker-compose up -d postgres redis
```

或者使用本地安装的PostgreSQL和Redis。

### 4. 创建数据库

```bash
# 连接PostgreSQL
psql -U postgres -h localhost

# 创建数据库
CREATE DATABASE workout_plan;
\q
```

### 5. 运行数据库迁移

```bash
# 数据库表会在首次启动时自动创建(synchronize: true)
# 生产环境需要使用迁移
npm run migration:run
```

### 6. 启动开发服务器

```bash
npm run start:dev
```

服务器将在 http://localhost:3000 启动。

## 测试API

### 1. 健康检查

```bash
curl http://localhost:3000/api/v1/health
```

### 2. 用户注册

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "13800138000",
    "password": "password123",
    "nickName": "测试用户"
  }'
```

### 3. 用户登录

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "13800138000",
    "password": "password123"
  }'
```

### 4. 获取用户列表(需要token)

```bash
curl http://localhost:3000/api/v1/users \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## 数据库管理

### 使用 pgAdmin

1. 访问 http://localhost:5050
2. 登录 (admin@workout.com / admin)
3. 添加新服务器:
   - Name: workout_postgres
   - Host: postgres
   - Port: 5432
   - Username: postgres
   - Password: postgres

### 使用命令行

```bash
# 进入PostgreSQL容器
docker exec -it workout_postgres psql -U postgres -d workout_plan

# 查看所有表
\dt

# 查看用户表
SELECT * FROM users;

# 退出
\q
```

## 常见问题

### 1. 端口已被占用

如果3000、5432等端口已被占用,可以修改 `docker-compose.yml` 中的端口映射。

### 2. 数据库连接失败

检查 `.env` 文件中的数据库配置是否正确。

### 3. Docker容器无法启动

```bash
# 清理所有容器和卷
docker-compose down -v

# 重新构建并启动
docker-compose up -d --build
```

### 4. 查看TypeORM生成的SQL

设置环境变量 `NODE_ENV=development`,TypeORM会在控制台打印SQL语句。

## 下一步

- 阅读 [API文档](./API.md) (待创建)
- 了解 [数据库设计](./DATABASE.md) (待创建)
- 查看 [开发规范](./DEVELOPMENT.md) (待创建)

## 开发建议

1. 使用 VS Code 进行开发
2. 安装推荐的扩展:
   - ESLint
   - Prettier
   - Docker
   - Thunder Client (API测试)
3. 启用自动保存和格式化

## 需要帮助?

如有问题,请提交 Issue 或查看项目文档。
