# PostgreSQL 数据库快速设置指南

**适用于**: Windows 本地开发环境
**PostgreSQL 版本**: 18
**安装路径**: D:\PostgreSQL

---

## 🚀 一键初始化 (推荐)

### 步骤 1: 打开 PowerShell

在项目根目录打开 PowerShell:
1. 在文件资源管理器地址栏输入 `powershell`
2. 按回车

### 步骤 2: 执行初始化脚本

```powershell
cd scripts
.\setup-database.ps1
```

### 步骤 3: 按提示操作

1. **输入 PostgreSQL 密码** (postgres 用户的密码,安装时设置的)
2. 脚本会自动:
   - ✓ 测试连接
   - ✓ 创建数据库 `workout_plan`
   - ✓ 执行 P0.5 数据库迁移
   - ✓ 验证表结构

### 预期输出

```
==========================================
  PostgreSQL 数据库初始化
==========================================

✓ PostgreSQL 已安装: D:\PostgreSQL\18\bin\psql.exe

请输入 PostgreSQL 密码 (postgres 用户):
*****

[步骤 1/5] 测试 PostgreSQL 连接...
✓ PostgreSQL 连接成功
  版本: PostgreSQL 18...

[步骤 2/5] 检查数据库 'workout_plan' 是否存在...
✓ 数据库 'workout_plan' 创建成功

[步骤 3/5] 验证数据库连接...
✓ 可以连接到数据库 'workout_plan'

[步骤 4/5] 更新后端配置文件...
✓ .env 文件已备份到 .env.backup

[步骤 5/5] 执行数据库迁移...

待执行的迁移:
No pending migrations

Migration RefactorToAreaCode1700000000000 has been executed successfully.

==========================================
  ✓ 数据库初始化完成!
==========================================

数据库信息:
  - 名称: workout_plan
  - 地址: localhost:5432
  - 用户: postgres
```

---

## 🔍 手动验证

### 验证 1: 检查数据库是否创建

```powershell
D:\PostgreSQL\18\bin\psql.exe -U postgres -l
# 应该看到 workout_plan 数据库
```

### 验证 2: 检查表结构

```powershell
D:\PostgreSQL\18\bin\psql.exe -U postgres -d workout_plan -c "\d users"
```

**预期输出** (包含 P0.5 新字段):
```
                          Table "public.users"
    Column     |          Type          | Collation | Nullable |
---------------+------------------------+-----------+----------+
 id            | uuid                   |           | not null |
 phone         | character varying(20)  |           | not null |
 email         | character varying(100) |           |          |
 nickname      | character varying(50)  |           |          |
 real_name     | character varying(50)  |           |          | ← P0.5 新增
 gender        | user_gender_enum       |           |          | ← P0.5 新增
 area_code     | character varying(6)   |           |          | ← P0.5 新增
 ...
```

### 验证 3: 检查迁移记录

```powershell
D:\PostgreSQL\18\bin\psql.exe -U postgres -d workout_plan -c "SELECT * FROM migrations;"
```

**预期输出**:
```
    timestamp    |              name
-----------------+--------------------------------
 1700000000000   | RefactorToAreaCode1700000000000
```

---

## 🛠️ 常见问题

### 问题 1: 密码错误

**错误信息**:
```
psql: error: connection to server failed: FATAL: password authentication failed
```

**解决方法**:
1. 确认您记得安装 PostgreSQL 时设置的密码
2. 重置密码:
   - 找到 `pg_hba.conf` 文件 (通常在 `D:\PostgreSQL\18\data\`)
   - 暂时改为 `trust` 模式
   - 重启服务后用 `ALTER USER` 修改密码

---

### 问题 2: 数据库已存在

脚本会提示:
```
✓ 数据库 'workout_plan' 已存在
是否重新创建数据库? (会删除所有数据) [y/N]
```

- 输入 `y`: 删除并重新创建 (清空所有数据)
- 输入 `N`: 保留现有数据库

---

### 问题 3: 迁移已执行

**错误信息**:
```
No pending migrations
```

**说明**: 迁移已经执行过,数据库已是最新状态。

**验证**: 检查 users 表是否有 `area_code` 字段

---

### 问题 4: 端口被占用

**错误信息**:
```
could not connect to server: Connection refused
```

**解决方法**:
1. 检查服务状态:
   ```powershell
   Get-Service -Name postgresql-x64-18
   ```
2. 如果未运行:
   ```powershell
   Start-Service postgresql-x64-18
   ```

---

## 📝 .env 配置

确认 `backend/.env` 文件中的配置正确:

```env
# 数据库配置
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=您的密码  # 安装时设置的密码
DB_DATABASE=workout_plan
```

**注意**:
- 脚本会自动备份 `.env` 为 `.env.backup`
- 如果配置错误,可以从备份恢复

---

## ✅ 下一步

数据库初始化完成后:

### 1. 启动后端服务

```powershell
cd backend
npm run start:dev
```

### 2. 验证 API

浏览器打开:
- http://localhost:3000/meta (应该返回 JSON 数据)
- http://localhost:3000/api (Swagger 文档)

### 3. 通知前端

如果前端需要联调,提供以下信息:
```
测试环境:
  - API地址: http://您的内网IP:3000
  - Swagger: http://您的内网IP:3000/api

获取内网IP:
  ipconfig | findstr "IPv4"
```

---

## 🔧 高级操作

### 查看所有表

```powershell
D:\PostgreSQL\18\bin\psql.exe -U postgres -d workout_plan -c "\dt"
```

### 查看表数据

```powershell
# 查看用户表
D:\PostgreSQL\18\bin\psql.exe -U postgres -d workout_plan -c "SELECT * FROM users LIMIT 10;"
```

### 回滚迁移

```powershell
cd backend
npm run migration:revert
```

### 删除数据库

```powershell
D:\PostgreSQL\18\bin\psql.exe -U postgres -c "DROP DATABASE workout_plan;"
```

---

**创建日期**: 2025-11-15
**最后更新**: 2025-11-15
**维护人员**: 后端开发团队
