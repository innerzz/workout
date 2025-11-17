# 健身APP - Workout Plan

一个功能完整的健身社交与教练预约平台,支持微信登录、课程预约、社交互动等功能。

## 功能特性

### 用户功能
- 🔐 多种登录方式:微信登录、手机号登录
- 👤 完善的个人资料管理
- 🏋️ 浏览和购买健身课程
- 📅 课程日历与行程管理
- ⭐ 课后评价系统

### 教练功能
- 📝 创建和管理个人档案
- 📸 上传个人照片和资质证明
- 📍 设置所在城市和服务范围
- 💰 创建和定价课程
- 📊 查看学员评价和统计数据

### 社交功能
- 📱 发布健身动态(文字、图片、视频)
- 👍 点赞、评论、分享
- 👥 关注好友和教练
- 💬 私信聊天

### 支付功能
- 💳 支持微信支付
- 💰 支持支付宝
- 🏦 支持银行卡支付
- 🔄 订单管理和退款

## 技术栈

### 后端
- **框架**: NestJS + TypeScript
- **数据库**: PostgreSQL
- **ORM**: TypeORM
- **缓存**: Redis
- **认证**: JWT + Passport
- **文件存储**: 阿里云OSS

### 前端 (计划)
- **框架**: React Native
- **状态管理**: Redux Toolkit
- **UI组件**: React Native Paper
- **导航**: React Navigation

### 开发工具
- **容器化**: Docker + Docker Compose
- **版本控制**: Git
- **API文档**: Swagger (计划)

## 快速开始

### 环境要求
- Node.js >= 18
- PostgreSQL >= 15
- Redis >= 7
- Docker (可选)

### 使用 Docker 启动(推荐)

1. 克隆项目
```bash
git clone <repository-url>
cd workoutPlan
```

2. 配置环境变量
```bash
cd backend
cp .env.example .env
# 编辑 .env 文件,填入必要的配置
```

3. 启动所有服务
```bash
docker-compose up -d
```

4. 访问服务
- 后端API: http://localhost:3000
- pgAdmin: http://localhost:5050 (admin@workout.com / admin)

### 本地开发

1. 安装依赖
```bash
cd backend
npm install
```

2. 启动 PostgreSQL 和 Redis
```bash
# 使用 Docker 启动数据库和缓存
docker-compose up -d postgres redis
```

3. 运行数据库迁移
```bash
npm run migration:run
```

4. 启动开发服务器
```bash
npm run start:dev
```

## 项目结构

```
workoutPlan/
├── backend/                    # 后端项目
│   ├── src/
│   │   ├── modules/           # 业务模块
│   │   │   ├── user/         # 用户模块
│   │   │   ├── auth/         # 认证模块
│   │   │   ├── coach/        # 教练模块
│   │   │   ├── course/       # 课程模块
│   │   │   ├── payment/      # 支付模块
│   │   │   ├── social/       # 社交模块
│   │   │   └── calendar/     # 日历模块
│   │   ├── common/           # 公共组件
│   │   ├── config/           # 配置文件
│   │   ├── app.module.ts     # 应用主模块
│   │   └── main.ts           # 应用入口
│   ├── .env                  # 环境变量
│   ├── package.json          # 依赖配置
│   └── tsconfig.json         # TS配置
├── frontend/                  # 前端项目(待开发)
├── database/                  # 数据库脚本
│   └── init.sql              # 初始化脚本
├── docs/                      # 文档
├── docker-compose.yml         # Docker编排
└── README.md                 # 项目说明
```

## 数据库设计

### 核心表
- `users` - 用户表
- `coach_profiles` - 教练档案表
- `courses` - 课程表
- `orders` - 订单表
- `schedules` - 行程表
- `reviews` - 评价表
- `posts` - 帖子表
- `likes` - 点赞表
- `follows` - 关注表
- `comments` - 评论表

## API 文档

启动服务后访问: http://localhost:3000/api (计划添加 Swagger)

## 开发计划

### 第一阶段 ✅
- [x] 项目初始化
- [x] 数据库设计
- [x] 基础架构搭建
- [x] Docker 配置

### 第二阶段 🔄
- [ ] 用户认证模块
- [ ] 教练管理模块
- [ ] 课程管理模块
- [ ] 支付集成

### 第三阶段 📋
- [ ] 社交功能
- [ ] 日历系统
- [ ] 文件上传
- [ ] 消息推送

### 第四阶段 📋
- [ ] 移动端开发
- [ ] 性能优化
- [ ] 测试完善
- [ ] 生产部署

## 环境变量说明

查看 `backend/.env.example` 文件获取完整的环境变量列表。

主要配置项:
- `DB_*` - 数据库配置
- `JWT_*` - JWT认证配置
- `WECHAT_*` - 微信相关配置
- `ALIPAY_*` - 支付宝配置
- `OSS_*` - 文件存储配置

## 贡献指南

欢迎提交 Issue 和 Pull Request!

## 许可证

MIT License

## 联系方式

如有问题,请提交 Issue 或联系开发团队。
