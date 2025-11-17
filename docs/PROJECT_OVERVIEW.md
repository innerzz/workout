# 项目概览

## 项目信息

**项目名称:** 健身APP - Workout Plan
**当前版本:** 1.0.0
**开发状态:** 初始阶段 - 基础架构已完成
**技术栈:** NestJS + TypeScript + PostgreSQL

## 已完成的工作

### ✅ 第一阶段:项目初始化

1. **项目结构搭建**
   - 创建了完整的项目目录结构
   - 前后端分离架构
   - 模块化设计

2. **后端框架初始化**
   - NestJS 框架配置
   - TypeScript 配置
   - 依赖包安装和管理

3. **数据库设计**
   - PostgreSQL 数据库选型
   - TypeORM 集成
   - 完整的实体模型设计

4. **开发环境配置**
   - Docker 容器化配置
   - 环境变量管理
   - 开发工具配置

5. **用户认证系统**
   - JWT 认证实现
   - 手机号+密码登录
   - 微信登录接口(待实现具体逻辑)

6. **文档编写**
   - README 项目说明
   - 快速开始指南
   - API 使用示例

## 核心模块设计

### 1. 用户模块 (User Module)

**功能:**
- 用户信息管理
- 支持多种登录方式(手机号、微信)
- 用户角色管理(普通用户、教练、管理员)

**数据表:**
- `users` - 用户基础信息表

**已实现:**
- ✅ 用户实体定义
- ✅ 用户服务(CRUD)
- ✅ 用户控制器(API接口)

### 2. 认证模块 (Auth Module)

**功能:**
- 用户注册
- 用户登录
- JWT token 生成和验证
- 微信登录集成

**已实现:**
- ✅ JWT 策略
- ✅ Local 策略
- ✅ 认证守卫
- ✅ 注册接口
- ✅ 登录接口
- ⏳ 微信登录(接口已定义,逻辑待实现)
- ⏳ 短信验证码(接口已定义,逻辑待实现)

### 3. 教练模块 (Coach Module)

**功能:**
- 教练档案管理
- 资质认证
- 评分系统

**数据表:**
- `coach_profiles` - 教练档案表

**已实现:**
- ✅ 教练实体定义
- ⏳ 教练服务和API(待实现)

### 4. 课程模块 (Course Module)

**功能:**
- 课程创建和管理
- 课程浏览和搜索
- 课程预约

**数据表:**
- `courses` - 课程表

**已实现:**
- ✅ 课程实体定义
- ⏳ 课程服务和API(待实现)

### 5. 支付模块 (Payment Module)

**功能:**
- 微信支付
- 支付宝支付
- 银行卡支付
- 订单管理

**数据表:**
- `orders` - 订单表

**已实现:**
- ✅ 订单实体定义
- ⏳ 支付服务和API(待实现)

### 6. 社交模块 (Social Module)

**功能:**
- 发布动态
- 点赞和评论
- 关注系统

**数据表:**
- `posts` - 帖子表
- `likes` - 点赞表
- `follows` - 关注表
- `comments` - 评论表

**已实现:**
- ✅ 所有实体定义
- ⏳ 社交服务和API(待实现)

### 7. 日历模块 (Calendar Module)

**功能:**
- 训练行程管理
- 课后评价
- 日历视图

**数据表:**
- `schedules` - 行程表
- `reviews` - 评价表

**已实现:**
- ✅ 所有实体定义
- ⏳ 日历服务和API(待实现)

## 数据库架构

### 核心表关系

```
users (用户表)
  ├─→ coach_profiles (1对1)
  ├─→ posts (1对多)
  ├─→ orders (1对多)
  ├─→ schedules (1对多)
  └─→ reviews (1对多)

coach_profiles (教练档案)
  └─→ courses (1对多)

courses (课程)
  ├─→ orders (1对多)
  └─→ reviews (1对多)

posts (帖子)
  ├─→ likes (1对多)
  └─→ comments (1对多)

orders (订单)
  └─→ schedules (1对1)

schedules (行程)
  └─→ reviews (1对1)
```

### 已定义的实体

1. ✅ User - 用户实体
2. ✅ CoachProfile - 教练档案实体
3. ✅ Course - 课程实体
4. ✅ Order - 订单实体
5. ✅ Post - 帖子实体
6. ✅ Like - 点赞实体
7. ✅ Follow - 关注实体
8. ✅ Comment - 评论实体
9. ✅ Schedule - 行程实体
10. ✅ Review - 评价实体

## 技术选型

### 后端技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| NestJS | 11.x | Web框架 |
| TypeScript | 5.x | 开发语言 |
| PostgreSQL | 15.x | 关系型数据库 |
| TypeORM | 0.3.x | ORM框架 |
| Redis | 7.x | 缓存 |
| JWT | - | 认证 |
| Passport | - | 认证策略 |
| bcrypt | - | 密码加密 |

### 开发工具

- **容器化:** Docker + Docker Compose
- **版本控制:** Git
- **代码规范:** ESLint + Prettier
- **API测试:** Thunder Client / Postman

## 环境配置

### 必需的环境变量

```env
# 应用配置
NODE_ENV=development
PORT=3000

# 数据库配置
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=workout_plan

# JWT配置
JWT_SECRET=your-secret-key
JWT_EXPIRATION=7d

# 微信配置
WECHAT_APP_ID=
WECHAT_APP_SECRET=

# 支付配置
ALIPAY_APP_ID=
WECHAT_PAY_MERCHANT_ID=
```

## 项目启动

### 使用Docker (推荐)

```bash
docker-compose up -d
```

### 本地开发

```bash
cd backend
npm install
npm run start:dev
```

## 目录结构

```
workoutPlan/
├── backend/                    # 后端项目
│   ├── src/
│   │   ├── modules/           # 业务模块
│   │   │   ├── user/         # 用户模块 ✅
│   │   │   ├── auth/         # 认证模块 ✅
│   │   │   ├── coach/        # 教练模块 (实体定义完成)
│   │   │   ├── course/       # 课程模块 (实体定义完成)
│   │   │   ├── payment/      # 支付模块 (实体定义完成)
│   │   │   ├── social/       # 社交模块 (实体定义完成)
│   │   │   └── calendar/     # 日历模块 (实体定义完成)
│   │   ├── common/           # 公共组件
│   │   ├── config/           # 配置文件
│   │   ├── app.module.ts     # 应用主模块
│   │   └── main.ts           # 应用入口
│   ├── .env                  # 环境变量
│   ├── package.json          # 依赖配置
│   ├── tsconfig.json         # TS配置
│   ├── Dockerfile            # Docker配置
│   └── .gitignore            # Git忽略文件
├── frontend/                  # 前端项目 (待开发)
├── database/                  # 数据库脚本
│   └── init.sql              # 初始化脚本
├── docs/                      # 文档
│   ├── GETTING_STARTED.md    # 快速开始
│   ├── API_EXAMPLES.md       # API示例
│   └── PROJECT_OVERVIEW.md   # 项目概览
├── docker-compose.yml         # Docker编排
├── .gitignore                # Git忽略文件
└── README.md                 # 项目说明
```

## 下一步计划

### 第二阶段:核心功能开发

1. **教练管理**
   - [ ] 创建教练档案
   - [ ] 教练列表和搜索
   - [ ] 教练详情页面
   - [ ] 图片上传

2. **课程管理**
   - [ ] 创建课程
   - [ ] 课程列表和筛选
   - [ ] 课程详情
   - [ ] 课程购买流程

3. **支付集成**
   - [ ] 微信支付集成
   - [ ] 支付宝集成
   - [ ] 订单状态管理
   - [ ] 退款流程

### 第三阶段:社交功能

1. **动态发布**
   - [ ] 发布文字/图片/视频
   - [ ] 动态列表展示
   - [ ] 点赞和评论

2. **好友系统**
   - [ ] 关注/取消关注
   - [ ] 好友列表
   - [ ] 私信功能

### 第四阶段:日历和评价

1. **行程管理**
   - [ ] 创建训练行程
   - [ ] 日历视图
   - [ ] 提醒通知

2. **评价系统**
   - [ ] 课后评价
   - [ ] 评价展示
   - [ ] 评分统计

### 第五阶段:移动端开发

1. **React Native 应用**
   - [ ] 项目初始化
   - [ ] 页面开发
   - [ ] API集成
   - [ ] 测试和发布

## API端点总览

### 已实现 ✅

- `POST /api/v1/auth/register` - 用户注册
- `POST /api/v1/auth/login` - 用户登录
- `GET /api/v1/users` - 获取用户列表
- `GET /api/v1/users/:id` - 获取用户详情
- `PATCH /api/v1/users/:id` - 更新用户信息
- `DELETE /api/v1/users/:id` - 删除用户

### 待实现 ⏳

详见 API_EXAMPLES.md 文档

## 贡献者

- 项目初始化和架构设计
- 数据库设计
- 用户认证模块

## 许可证

MIT License

## 更新日志

### v1.0.0 (2024-11-14)

- ✅ 项目初始化
- ✅ 数据库设计完成
- ✅ 用户认证模块完成
- ✅ Docker配置完成
- ✅ 文档编写完成
