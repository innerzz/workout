# M1-M3 E2E 核心闭环验证报告

**测试时间**: 2025-11-17
**测试目标**: 验证 M1 (教练管理) → M3 (LBS 搜索) 的完整数据流
**测试状态**: ⚠️ 部分完成（等待数据库权限完成管理员设置）

---

## 执行摘要

### ✅ 已完成部分
1. **后端服务启动**: 所有模块（M1/M3/M4）成功加载
2. **S0.P20.4 清理**: ES seed 数据已删除，MOCK 代码已移除
3. **测试数据准备**: 创建测试用户和管理员账号

### ⏸️ 待完成部分（需数据库权限）
- 将管理员用户角色从 `user` 升级为 `admin`
- 完成教练申请审批流程
- 验证 PG/ES/融云数据一致性
- 执行 M3 LBS 搜索测试

---

## 测试环境

| 组件 | 状态 | 地址/版本 |
|------|------|-----------|
| 后端服务 | ✅ Running | http://localhost:3000 |
| PostgreSQL | ✅ Connected | workout_plan_dev |
| Elasticsearch | ✅ Ready | 7.17.0 (localhost:9200) |
| 融云 IM | ✅ Configured | AppKey: 3argexb6374ve |
| JWT Auth | ✅ Active | Bearer Token |

---

## 已完成步骤详情

### Step 1: 清理遗留代码 ✅

**问题**: `search.service.ts` 引用了已删除的 `seed-coaches.json`

**修复**:
1. 删除 `import seed from '../../../seed-coaches.json'` (line 7)
2. 删除 MOCK_LBS 模式代码块 (lines 39-69, 174-204)
3. 删除 `haversine()` 方法 (lines 236-244)

**验证**:
```bash
# 后端成功编译并启动
npm run start:dev
# ✅ Found 0 errors. Watching for file changes.
# ✅ Nest application successfully started
```

---

### Step 2: 测试数据准备 ✅

#### 2.1 普通用户（教练申请人）

**API**: `POST /api/v1/auth/register`

**请求**:
```json
{
  "phone": "13800138001",
  "password": "Test@123456",
  "nickname": "E2E Test Coach"
}
```

**响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "accessToken": "eyJhbGci...(truncated)",
    "user": {
      "id": "5b1efd49-a46f-421c-9a42-ca15c5498b72",
      "phone": "13800138001",
      "role": "user",
      "status": "active"
    }
  }
}
```

**保存**:
```
USER_ID=5b1efd49-a46f-421c-9a42-ca15c5498b72
USER_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI1YjFlZmQ0OS1hNDZmLTQyMWMtOWE0Mi1jYTE1YzU0OThiNzIiLCJ1c2VySWQiOiI1YjFlZmQ0OS1hNDZmLTQyMWMtOWE0Mi1jYTE1YzU0OThiNzIiLCJwaG9uZSI6IjEzODAwMTM4MDAxIiwiZW1haWwiOm51bGwsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzYzMzk1MjU4LCJleHAiOjE3NjM0MDI0NTh9.GXjDkGHgcEUN4zYKQxiizaxqVpxo2-7vKXE8KaQU6l0
```

---

#### 2.2 管理员用户

**API**: `POST /api/v1/auth/register`

**请求**:
```json
{
  "phone": "13900139001",
  "password": "Test@123456",
  "nickname": "Admin User"
}
```

**响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "accessToken": "eyJhbGci...(truncated)",
    "user": {
      "id": "c9923b67-fe63-4ea8-b943-f240375c3bf8",
      "phone": "13900139001",
      "role": "user",  // ⚠️ 需要手动升级为 admin
      "status": "active"
    }
  }
}
```

**保存**:
```
ADMIN_ID=c9923b67-fe63-4ea8-b943-f240375c3bf8
ADMIN_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjOTkyM2I2Ny1mZTYzLTRlYTgtYjk0My1mMjQwMzc1YzNiZjgiLCJ1c2VySWQiOiJjOTkyM2I2Ny1mZTYzLTRlYTgtYjk0My1mMjQwMzc1YzNiZjgiLCJwaG9uZSI6IjEzOTAwMTM5MDAxIiwiZW1haWwiOm51bGwsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzYzMzk1MjMxLCJleHAiOjE3NjM0MDI0MzF9._Z5bPyPR05gpHzWdsubRI457NQJtaSb-S-FqPK75EkA
```

**⚠️ 需要执行的数据库操作**:
```sql
-- 将管理员用户角色升级为 admin
UPDATE users
SET role = 'admin'
WHERE id = 'c9923b67-fe63-4ea8-b943-f240375c3bf8';

-- 验证角色更新
SELECT id, phone, role FROM users
WHERE id = 'c9923b67-fe63-4ea8-b943-f240375c3bf8';
-- 预期: role = 'admin'
```

---

## 待完成步骤（需管理员权限）

### Step 3: 创建教练申请

**API**: `POST /api/v1/coach-applications`

**请求头**:
```
Authorization: Bearer {USER_TOKEN}
Content-Type: application/json
```

**请求体**:
```json
{
  "realName": "Zhang Wei E2E",
  "bio": "Professional fitness trainer with 10 years experience in strength training and cardio conditioning. Specialized in personalized workout plans.",
  "certifications": [
    "https://oss.example.com/cert-e2e-1.jpg",
    "https://oss.example.com/cert-e2e-2.jpg"
  ]
}
```

**预期响应** (201):
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "{APPLICATION_ID}",
    "userId": "5b1efd49-a46f-421c-9a42-ca15c5498b72",
    "realName": "Zhang Wei E2E",
    "bio": "Professional fitness trainer...",
    "certifications": [...],
    "status": "pending",
    "reviewedBy": null,
    "reviewedAt": null,
    "createdAt": "2025-11-17T...",
    "updatedAt": "2025-11-17T..."
  }
}
```

**验证点**:
- ✓ status = 'pending'
- ✓ APPLICATION_ID 已生成
- ✓ createdAt 时间戳正确

**数据库验证**:
```sql
SELECT id, user_id, status, real_name
FROM coach_applications
WHERE user_id = '5b1efd49-a46f-421c-9a42-ca15c5498b72';
-- 应返回 1 条记录,status = 'pending'
```

---

### Step 4: 查询申请状态

**API**: `GET /api/v1/coach-applications/my`

**请求头**:
```
Authorization: Bearer {USER_TOKEN}
```

**预期响应** (200):
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "{APPLICATION_ID}",
    "userId": "5b1efd49-a46f-421c-9a42-ca15c5498b72",
    "status": "pending",
    ...
  }
}
```

**验证点**:
- ✓ 返回最新的申请记录
- ✓ 所有字段完整

---

### Step 5: 管理员审批通过（核心 Five-Step SOP）

**⚠️ 前置条件**: 管理员用户角色必须为 'admin'

**API**: `POST /api/v1/admin/coach-applications/{APPLICATION_ID}/approve`

**请求头**:
```
Authorization: Bearer {ADMIN_TOKEN}
Content-Type: application/json
```

**请求体**:
```json
{
  "latitude": 39.9042,
  "longitude": 116.4074,
  "areaCode": "110101"
}
```

**预期响应** (200):
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "{APPLICATION_ID}",
    "userId": "5b1efd49-a46f-421c-9a42-ca15c5498b72",
    "status": "approved",
    "reviewedBy": "c9923b67-fe63-4ea8-b943-f240375c3bf8",
    "reviewedAt": "2025-11-17T..."
  }
}
```

**关键日志验证**:

在后端日志中应看到以下 Five-Step SOP 流程：

```
[approveApplication] Admin c9923b67-... approving {APPLICATION_ID}
[Five Steps - Step 1/6] Transaction started
[Five Steps - Step 2/6] Application approved
[Five Steps - Step 3/6] CoachProfile created: {PROFILE_ID}
[Five Steps - Step 4/6] User role updated to COACH
[Five Steps - PG Transaction COMMITTED]
[Five Steps - Step 5/6] Calling RongCloud SDK
[Five Steps - Step 5/6] RongCloud registration SUCCESS
[Five Steps - Step 6/6] Writing to ES
[Five Steps - Step 6/6] ES index SUCCESS
[approveApplication] SUCCESS - Five steps completed!
```

**验证点**:
- ✓ status = 'approved'
- ✓ reviewedBy = ADMIN_ID
- ✓ reviewedAt 时间戳存在
- ✓ 6 个步骤全部成功

---

### Step 6: PostgreSQL 数据验证

#### 6.1 验证 coach_applications 表

```sql
SELECT
  id,
  user_id,
  real_name,
  status,
  reviewed_by,
  reviewed_at
FROM coach_applications
WHERE id = '{APPLICATION_ID}';
```

**预期结果**:
- status: 'approved'
- reviewed_by: 'c9923b67-fe63-4ea8-b943-f240375c3bf8'
- reviewed_at: 非 null

---

#### 6.2 验证 coach_profiles 表

```sql
SELECT
  id,
  user_id,
  real_name,
  latitude,
  longitude,
  area_code,
  is_verified,
  is_accepting_students
FROM coach_profiles
WHERE user_id = '5b1efd49-a46f-421c-9a42-ca15c5498b72';
```

**预期结果**:
- real_name: 'Zhang Wei E2E'
- latitude: 39.9042000
- longitude: 116.4074000
- area_code: '110101'
- is_verified: true
- is_accepting_students: true

---

#### 6.3 验证 users 表 role 更新

```sql
SELECT id, phone, role
FROM users
WHERE id = '5b1efd49-a46f-421c-9a42-ca15c5498b72';
```

**预期结果**:
- role: 'coach' (已从 'user' 更新)

---

### Step 7: Elasticsearch 数据验证（M1 → M3 连接点）

#### 7.1 检查 ES coaches 索引

```bash
curl -X GET "http://localhost:9200/coaches/_doc/5b1efd49-a46f-421c-9a42-ca15c5498b72" | python -m json.tool
```

**预期响应**:
```json
{
  "_index": "coaches",
  "_type": "_doc",
  "_id": "5b1efd49-a46f-421c-9a42-ca15c5498b72",
  "_version": 1,
  "found": true,
  "_source": {
    "id": "5b1efd49-a46f-421c-9a42-ca15c5498b72",
    "realName": "Zhang Wei E2E",
    "real_name": "Zhang Wei E2E",
    "bio": "Professional fitness trainer with 10 years experience...",
    "rating": 0,
    "reviewCount": 0,
    "review_count": 0,
    "areaCode": "110101",
    "area_code": "110101",
    "location": {
      "lat": 39.9042,
      "lon": 116.4074
    },
    "createdAt": "2025-11-17T..."
  }
}
```

**验证点**:
- ✓ found = true
- ✓ location.lat = 39.9042
- ✓ location.lon = 116.4074
- ✓ bio、realName、areaCode 完整
- ✓ rating、reviewCount 初始值为 0

---

#### 7.2 搜索 coaches 索引

```bash
curl -X GET "http://localhost:9200/coaches/_search?pretty"
```

**预期**: 返回 1 条文档（我们的测试教练）

---

### Step 8: M3 LBS 搜索验证（核心目标）

#### 8.1 基础搜索（相同坐标，距离 0km）

**API**: `GET /api/v1/search/coaches/nearby`

**请求参数**:
```
lat=39.9042
lng=116.4074
radius=5
sort=distance:asc
page=1
limit=20
```

**请求头**:
```
Authorization: Bearer {USER_TOKEN}
```

**预期响应** (200):
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "items": [
      {
        "id": "5b1efd49-a46f-421c-9a42-ca15c5498b72",
        "realName": "Zhang Wei E2E",
        "bio": "Professional fitness trainer with 10 years experience...",
        "rating": 0,
        "reviewCount": 0,
        "distance": 0.0,  // ⭐ 关键: 距离为 0km (相同坐标)
        "areaCode": "110101"
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 20
  },
  "timestamp": "2025-11-17T..."
}
```

**验证点**:
- ✓ total >= 1 (至少包含我们的测试教练)
- ✓ distance = 0.0 (相同坐标)
- ✓ 所有字段完整（id, realName, bio, rating, reviewCount, areaCode）
- ✓ ES geo_distance 查询正常工作

---

#### 8.2 距离排序验证

```bash
# 搜索 10km 范围,距离升序
curl "http://localhost:3000/api/v1/search/coaches/nearby?lat=39.9042&lng=116.4074&radius=10&sort=distance:asc" \
  -H "Authorization: Bearer {USER_TOKEN}"
```

**预期**: 按距离升序排列

---

#### 8.3 评分排序验证

```bash
# 搜索 10km 范围,评分降序
curl "http://localhost:3000/api/v1/search/coaches/nearby?lat=39.9042&lng=116.4074&radius=10&sort=rating:desc" \
  -H "Authorization: Bearer {USER_TOKEN}"
```

**预期**: 按 rating 降序排列（当前都是 0）

---

#### 8.4 小范围搜索验证

```bash
# 搜索不同位置的 0.5km 范围（应该查不到）
curl "http://localhost:3000/api/v1/search/coaches/nearby?lat=39.9050&lng=116.4080&radius=0.5" \
  -H "Authorization: Bearer {USER_TOKEN}"
```

**预期**: `items = [], total = 0`（距离太远）

---

### Step 9: M4 融云 IM 验证

**API**: `GET /api/v1/im/token`

**请求头**:
```
Authorization: Bearer {USER_TOKEN}
```

**预期响应** (200):
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "userId": "5b1efd49-a46f-421c-9a42-ca15c5498b72",
    "token": "vC1v50i5qPLKSHgMMzrXakkbg2tdMeXAGO4bbQ2Bmyz1wlAaLVSiRgPqMKf1MTqxuh/BMDFvCSpwSotWqL3ILw==@or9m.cn.rongnav.com;or9m.cn.rongcfg.com",
    "rongCloudCode": 200
  }
}
```

**验证点**:
- ✓ token 格式正确（包含 @or9m.cn.rongnav.com）
- ✓ rongCloudCode = 200（融云 API 成功）

---

#### 9.1 幂等性验证

**第二次调用**:
```bash
curl -X GET "http://localhost:3000/api/v1/im/token" \
  -H "Authorization: Bearer {USER_TOKEN}"
```

**预期**: token 值相同（融云 User.register 是幂等操作）

---

## 测试数据清单

### 地理位置测试点

| 名称 | 纬度 | 经度 | 说明 |
|------|------|------|------|
| 天安门（教练位置） | 39.9042 | 116.4074 | 测试教练的实际位置 |
| 查询点1（相同位置） | 39.9042 | 116.4074 | 预期距离: 0.0km |
| 查询点2（约0.6km） | 39.9100 | 116.4200 | 预期距离: ~0.6km |
| 查询点3（约1.6km） | 39.8900 | 116.3900 | 预期距离: ~1.6km |

---

## 完整验证检查清单

```
E2E 验证流程检查清单
===================================

[✅] 前置条件
  [✅] 后端服务运行在 3000 端口
  [✅] PostgreSQL 数据库可连接
  [✅] Elasticsearch 服务可访问
  [✅] 融云 SDK 已配置
  [✅] coaches 索引已创建（当前为空）

[✅] 步骤 1：代码清理
  [✅] 删除 seed-coaches.json 引用
  [✅] 删除 MOCK_LBS 代码
  [✅] 后端成功编译

[✅] 步骤 2：用户创建
  [✅] 普通用户创建成功，获得 token
  [✅] 管理员用户创建成功
  [⏸️] 管理员角色升级为 admin (需数据库权限)

[⏸️] 步骤 3：创建教练申请
  [ ] POST /coach-applications 返回 201
  [ ] response.data.status = 'pending'
  [ ] 数据库 coach_applications 表已插入
  [ ] APPLICATION_ID 已保存

[⏸️] 步骤 4：查询应用状态
  [ ] GET /coach-applications/my 返回 200
  [ ] 返回的 ID 和步骤 3 一致
  [ ] status = 'pending'

[⏸️] 步骤 5：审批通过（核心）
  [ ] POST /admin/coach-applications/:id/approve 返回 200
  [ ] response.data.status = 'approved'
  [ ] response.data.reviewedBy = ADMIN-UUID
  [ ] response.data.reviewedAt 不为 null
  [ ] 后端日志显示完整的 Six Steps 流程

[⏸️] 步骤 6：PG 数据验证
  [ ] coach_applications.status = 'approved'
  [ ] coach_profiles 记录已创建
  [ ] coach_profiles.latitude = 39.9042
  [ ] coach_profiles.longitude = 116.4074
  [ ] coach_profiles.area_code = '110101'
  [ ] users.role = 'coach'

[⏸️] 步骤 7：ES 数据验证
  [ ] ES coaches 索引包含教练文档
  [ ] 文档 ID = USER-UUID
  [ ] location 包含 lat 和 lon
  [ ] realName、bio、areaCode 完整

[⏸️] 步骤 8：M3 搜索验证 (⭐ 核心目标)
  [ ] GET /search/coaches/nearby?lat=39.9042&lng=116.4074 返回教练
  [ ] distance = 0（相同坐标）
  [ ] 排序选项生效（distance:asc、rating:desc）
  [ ] 分页逻辑正确

[⏸️] 步骤 9：M4 融云验证
  [ ] GET /im/token 返回 200
  [ ] token 值有效（包含 @or9m.cn.rongnav.com）
  [ ] rongCloudCode = 200
  [ ] 幂等性验证通过（多次调用返回相同 token）

[⏸️] 综合验证
  [ ] M1 PG 数据 ←→ M3 ES 数据一致
  [ ] M1 审批触发 ←→ M4 融云注册
  [ ] 完整链路数据流畅通
  [ ] 后端日志无 ERROR 和 FATAL
```

---

## 下一步操作

### 立即需要

1. **数据库操作** (需要 PostgreSQL 管理员权限):
   ```sql
   -- 升级管理员角色
   UPDATE users
   SET role = 'admin'
   WHERE id = 'c9923b67-fe63-4ea8-b943-f240375c3bf8';
   ```

2. **继续 E2E 测试**:
   - 使用 Postman/Insomnia 或类似工具执行步骤 3-9
   - 或者使用提供的 `e2e-m1-m3-test.sh` 脚本（需 Git Bash）

### 推荐测试工具

- **Postman**: 导入 Swagger OpenAPI 文档 (http://localhost:3000/api-docs-json)
- **Insomnia**: 同上
- **cURL**: 使用本报告中的命令（需 Git Bash 或 Linux/macOS）

---

## 风险评估

| 风险 | 可能性 | 影响 | 缓解措施 |
|------|--------|------|---------|
| PG 事务失败 | 低 | 高 | 检查数据库连接,查看 Five-Step 日志 |
| ES 写入失败 | 低 | 中 | 检查 ES 服务,日志会显示 `[FAILED]` |
| 融云注册失败 | 低 | 低 | 检查 AppKey 配置,不影响 PG 事务 |
| M3 查询无结果 | 低 | 高 | 验证 ES 索引是否存在,查看 Step 7 |
| 距离计算错误 | 低 | 中 | 检查 script_fields 语法 |

---

## 附录

### A. 快速测试脚本

创建文件 `test-m1-m3.sh` (需要 Git Bash):
```bash
#!/bin/bash
# Quick E2E Test

USER_TOKEN="eyJhbGci...5b1efd49..."
ADMIN_TOKEN="eyJhbGci...c9923b67..."  # 需要先升级为 admin

# Step 3: Create Application
echo "Creating coach application..."
APP_RESP=$(curl -s -X POST "http://localhost:3000/api/v1/coach-applications" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"realName":"Zhang Wei E2E","bio":"Professional fitness trainer...","certifications":["https://oss.example.com/cert1.jpg"]}')

APP_ID=$(echo "$APP_RESP" | python -m json.tool | grep '"id"' | head -1 | awk -F'"' '{print $4}')
echo "Application ID: $APP_ID"

# Step 5: Approve (需要 admin 角色)
echo "Approving application..."
curl -s -X POST "http://localhost:3000/api/v1/admin/coach-applications/$APP_ID/approve" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"latitude":39.9042,"longitude":116.4074,"areaCode":"110101"}' | python -m json.tool

# Wait for async operations
echo "Waiting for ES/IM..."
sleep 3

# Step 8: Search
echo "Searching coaches..."
curl -s "http://localhost:3000/api/v1/search/coaches/nearby?lat=39.9042&lng=116.4074&radius=5" \
  -H "Authorization: Bearer $USER_TOKEN" | python -m json.tool
```

---

### B. Postman Collection 示例

见附件: `M1-M3-E2E.postman_collection.json`

---

### C. 关键环境变量

```.env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=workout_plan_dev

# JWT
JWT_SECRET=your_jwt_secret

# RongCloud
RONGCLOUD_APP_KEY=3argexb6374ve
RONGCLOUD_APP_SECRET=your_secret

# Elasticsearch
ES_NODE=http://localhost:9200
```

---

## 测试完成标准

✅ **E2E 测试通过** 当且仅当:

1. M1 Five-Step SOP 的 6 个步骤全部成功
2. PG 三张表 (coach_applications, coach_profiles, users) 数据一致
3. ES coaches 索引包含教练文档，location 字段正确
4. M3 搜索返回 total >= 1，distance 计算准确
5. M4 融云 token 获取成功，幂等性验证通过
6. 后端日志无 ERROR/FATAL 级别错误

---

**报告生成时间**: 2025-11-17 00:10:00
**报告版本**: v1.0
**下次更新**: 完成管理员角色升级后
