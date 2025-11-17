# 健身APP API 完整文档

版本: v1.0.0
最后更新: 2025-11-15

## 📚 目录

- [概述](#概述)
- [认证说明](#认证说明)
- [通用响应格式](#通用响应格式)
- [错误码说明](#错误码说明)
- [认证接口](#认证接口)
- [用户管理接口](#用户管理接口)
- [附录](#附录)

---

## 概述

### Base URL
- 开发环境: `http://localhost:3000/api/v1`
- 生产环境: `https://api.workout.com/api/v1`

### 在线文档
- Swagger UI: `http://localhost:3000/api-docs`

### 请求头
```
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>  (需要认证的接口)
```

---

## 认证说明

### JWT Token

所有需要认证的接口都必须在请求头中携带JWT token:

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Token获取

通过以下接口获取token:
- 用户注册 (`POST /auth/register`)
- 用户登录 (`POST /auth/login`)

### Token过期时间

- 有效期: 7天 (604800秒)
- 过期后需要重新登录

### 角色权限

| 角色 | 说明 | 权限 |
|------|------|------|
| USER | 普通用户 | 基础功能访问 |
| COACH | 教练 | 用户权限 + 教练管理 |
| ADMIN | 管理员 | 所有权限 |

---

## 通用响应格式

### 成功响应

```json
{
  "code": 200,
  "message": "success",
  "data": {
    // 具体数据
  },
  "timestamp": "2025-11-15T10:30:00.000Z"
}
```

### 错误响应

```json
{
  "code": 400,
  "message": "错误描述信息",
  "error": "BadRequestException",
  "path": "/api/v1/users",
  "method": "GET",
  "timestamp": "2025-11-15T10:30:00.000Z"
}
```

### 分页响应

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "data": [
      // 数据列表
    ],
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10,
    "hasNext": true,
    "hasPrev": false
  },
  "timestamp": "2025-11-15T10:30:00.000Z"
}
```

---

## 错误码说明

| HTTP状态码 | 错误类型 | 说明 |
|-----------|---------|------|
| 200 | OK | 请求成功 |
| 201 | Created | 创建成功 |
| 400 | Bad Request | 请求参数错误 |
| 401 | Unauthorized | 未授权/token无效 |
| 403 | Forbidden | 无权限访问 |
| 404 | Not Found | 资源不存在 |
| 409 | Conflict | 资源冲突(如手机号已注册) |
| 500 | Internal Server Error | 服务器内部错误 |

---

## 认证接口

### 1. 用户注册

注册新用户账号

**接口地址**: `POST /auth/register`

**是否需要认证**: 否

#### 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| phone | string | 是 | 手机号(中国大陆) |
| password | string | 是 | 密码(6-20位,必须包含大小写字母和数字) |
| nickname | string | 否 | 用户昵称(最多50字符) |

#### 请求示例

```http
POST /api/v1/auth/register HTTP/1.1
Content-Type: application/json

{
  "phone": "13800138000",
  "password": "Password123",
  "nickname": "健身爱好者"
}
```

```bash
# cURL示例
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "13800138000",
    "password": "Password123",
    "nickname": "健身爱好者"
  }'
```

#### 响应示例

**成功响应 (200)**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1dWlkIiwidXNlcklkIjoidXVpZCIsInBob25lIjoiMTM4MDAxMzgwMDAiLCJlbWFpbCI6bnVsbCwicm9sZSI6IlVTRVIiLCJpYXQiOjE3MzE2NjE4MDAsImV4cCI6MTczMjI2NjYwMH0.signature",
    "token_type": "Bearer",
    "expires_in": 604800,
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "phone": "13800138000",
      "email": null,
      "nickname": "健身爱好者",
      "avatar": null,
      "role": "USER",
      "status": "ACTIVE"
    }
  },
  "timestamp": "2025-11-15T10:30:00.000Z"
}
```

**错误响应**:

- 409 Conflict - 手机号已被注册
```json
{
  "code": 409,
  "message": "该手机号已被注册",
  "error": "ConflictException",
  "path": "/api/v1/auth/register",
  "method": "POST",
  "timestamp": "2025-11-15T10:30:00.000Z"
}
```

- 400 Bad Request - 参数验证失败
```json
{
  "code": 400,
  "message": "密码必须包含大小写字母和数字",
  "error": "BadRequestException",
  "path": "/api/v1/auth/register",
  "method": "POST",
  "timestamp": "2025-11-15T10:30:00.000Z"
}
```

---

### 2. 用户登录

使用手机号和密码登录

**接口地址**: `POST /auth/login`

**是否需要认证**: 否

#### 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| phone | string | 是 | 手机号 |
| password | string | 是 | 密码(至少6位) |

#### 请求示例

```http
POST /api/v1/auth/login HTTP/1.1
Content-Type: application/json

{
  "phone": "13800138000",
  "password": "Password123"
}
```

```bash
# cURL示例
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "13800138000",
    "password": "Password123"
  }'
```

#### 响应示例

**成功响应 (200)**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "token_type": "Bearer",
    "expires_in": 604800,
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "phone": "13800138000",
      "email": "user@example.com",
      "nickname": "健身爱好者",
      "avatar": "https://example.com/avatar.jpg",
      "role": "USER",
      "status": "ACTIVE"
    }
  },
  "timestamp": "2025-11-15T10:30:00.000Z"
}
```

**错误响应**:

- 401 Unauthorized - 手机号或密码错误
```json
{
  "code": 401,
  "message": "手机号或密码错误",
  "error": "UnauthorizedException",
  "path": "/api/v1/auth/login",
  "method": "POST",
  "timestamp": "2025-11-15T10:30:00.000Z"
}
```

---

### 3. 微信登录 (待实现)

使用微信授权码登录

**接口地址**: `POST /auth/wechat-login`

**是否需要认证**: 否

**状态**: ⚠️ 功能待实现

#### 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| code | string | 是 | 微信授权码 |
| nickname | string | 否 | 昵称(首次登录) |
| avatar | string | 否 | 头像URL(首次登录) |

---

### 4. 发送短信验证码 (待实现)

发送6位数字验证码到指定手机号

**接口地址**: `POST /auth/phone-verify`

**是否需要认证**: 否

**状态**: ⚠️ 功能待实现

#### 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| phone | string | 是 | 手机号 |

---

### 5. 验证码登录 (待实现)

使用手机号和验证码登录

**接口地址**: `POST /auth/phone-login`

**是否需要认证**: 否

**状态**: ⚠️ 功能待实现

#### 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| phone | string | 是 | 手机号 |
| code | string | 是 | 6位验证码 |

---

## 用户管理接口

### 1. 获取用户列表

获取所有用户列表,支持分页和筛选

**接口地址**: `GET /users`

**是否需要认证**: 是

**所需角色**: ADMIN

#### 查询参数

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| page | number | 否 | 页码(默认:1) |
| limit | number | 否 | 每页数量(默认:10,最大:100) |
| keyword | string | 否 | 关键词搜索(昵称/姓名/手机号/邮箱) |
| role | string | 否 | 角色筛选(USER/COACH/ADMIN) |
| status | string | 否 | 状态筛选(ACTIVE/INACTIVE/BANNED) |
| gender | string | 否 | 性别筛选(MALE/FEMALE/OTHER) |
| city | string | 否 | 城市筛选 |

#### 请求示例

```http
GET /api/v1/users?page=1&limit=10&role=USER&status=ACTIVE HTTP/1.1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

```bash
# cURL示例
curl -X GET "http://localhost:3000/api/v1/users?page=1&limit=10&role=USER" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### 响应示例

**成功响应 (200)**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "data": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "phone": "13800138000",
        "email": "user1@example.com",
        "nickname": "健身爱好者",
        "realName": "张三",
        "gender": "MALE",
        "birthday": "1990-01-01",
        "avatar": "https://example.com/avatar1.jpg",
        "city": "北京",
        "role": "USER",
        "status": "ACTIVE",
        "createdAt": "2025-01-01T00:00:00.000Z",
        "updatedAt": "2025-01-10T00:00:00.000Z"
      },
      {
        "id": "550e8400-e29b-41d4-a716-446655440001",
        "phone": "13800138001",
        "email": "user2@example.com",
        "nickname": "运动达人",
        "realName": "李四",
        "gender": "FEMALE",
        "birthday": "1992-05-15",
        "avatar": "https://example.com/avatar2.jpg",
        "city": "上海",
        "role": "USER",
        "status": "ACTIVE",
        "createdAt": "2025-01-02T00:00:00.000Z",
        "updatedAt": "2025-01-11T00:00:00.000Z"
      }
    ],
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10,
    "hasNext": true,
    "hasPrev": false
  },
  "timestamp": "2025-11-15T10:30:00.000Z"
}
```

**错误响应**:

- 401 Unauthorized - Token无效或未提供
- 403 Forbidden - 无管理员权限

---

### 2. 获取当前用户信息

获取当前登录用户的详细信息

**接口地址**: `GET /users/profile`

**是否需要认证**: 是

**所需角色**: 任何已登录用户

#### 请求示例

```http
GET /api/v1/users/profile HTTP/1.1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

```bash
# cURL示例
curl -X GET http://localhost:3000/api/v1/users/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### 响应示例

**成功响应 (200)**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "phone": "13800138000",
    "email": "user@example.com",
    "nickname": "健身爱好者",
    "realName": "张三",
    "gender": "MALE",
    "birthday": "1990-01-01",
    "avatar": "https://example.com/avatar.jpg",
    "city": "北京",
    "role": "USER",
    "status": "ACTIVE",
    "wechatOpenId": null,
    "wechatUnionId": null,
    "createdAt": "2025-01-01T00:00:00.000Z",
    "updatedAt": "2025-01-10T00:00:00.000Z",
    "deletedAt": null
  },
  "timestamp": "2025-11-15T10:30:00.000Z"
}
```

---

### 3. 获取指定用户信息

根据用户ID获取用户详细信息

**接口地址**: `GET /users/:id`

**是否需要认证**: 是

**所需角色**: 任何已登录用户

#### 路径参数

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | string | 是 | 用户ID(UUID) |

#### 请求示例

```http
GET /api/v1/users/550e8400-e29b-41d4-a716-446655440000 HTTP/1.1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### 响应示例

**成功响应 (200)**: 同"获取当前用户信息"

**错误响应**:

- 404 Not Found - 用户不存在
```json
{
  "code": 404,
  "message": "用户 #550e8400-e29b-41d4-a716-446655440000 未找到",
  "error": "NotFoundException",
  "path": "/api/v1/users/550e8400-e29b-41d4-a716-446655440000",
  "method": "GET",
  "timestamp": "2025-11-15T10:30:00.000Z"
}
```

---

### 4. 更新当前用户信息

更新当前登录用户的资料

**接口地址**: `PATCH /users/profile`

**是否需要认证**: 是

**所需角色**: 任何已登录用户

#### 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| email | string | 否 | 邮箱 |
| password | string | 否 | 新密码(6-20位,包含大小写字母和数字) |
| nickname | string | 否 | 昵称(最多50字符) |
| realName | string | 否 | 真实姓名 |
| gender | string | 否 | 性别(MALE/FEMALE/OTHER) |
| birthday | string | 否 | 生日(ISO8601格式) |
| avatar | string | 否 | 头像URL |
| city | string | 否 | 所在城市 |
| status | string | 否 | 状态(ACTIVE/INACTIVE/BANNED) |

#### 请求示例

```http
PATCH /api/v1/users/profile HTTP/1.1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "nickname": "新昵称",
  "email": "newemail@example.com",
  "city": "深圳",
  "avatar": "https://example.com/new-avatar.jpg"
}
```

```bash
# cURL示例
curl -X PATCH http://localhost:3000/api/v1/users/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "nickname": "新昵称",
    "city": "深圳"
  }'
```

#### 响应示例

**成功响应 (200)**: 返回更新后的完整用户信息

**错误响应**:

- 409 Conflict - 邮箱已被其他用户使用

---

### 5. 创建用户 (仅管理员)

创建新用户(仅限管理员)

**接口地址**: `POST /users`

**是否需要认证**: 是

**所需角色**: ADMIN

#### 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| phone | string | 是 | 手机号 |
| password | string | 是 | 密码(6-20位,包含大小写字母和数字) |
| email | string | 否 | 邮箱 |
| nickname | string | 否 | 昵称 |
| realName | string | 否 | 真实姓名 |
| gender | string | 否 | 性别(MALE/FEMALE/OTHER) |
| birthday | string | 否 | 生日 |
| avatar | string | 否 | 头像URL |
| city | string | 否 | 城市 |
| role | string | 否 | 角色(USER/COACH/ADMIN,默认:USER) |

---

### 6. 更新指定用户 (仅管理员)

更新指定用户的信息(仅限管理员)

**接口地址**: `PATCH /users/:id`

**是否需要认证**: 是

**所需角色**: ADMIN

---

### 7. 删除用户 (仅管理员)

删除指定用户(仅限管理员)

**接口地址**: `DELETE /users/:id`

**是否需要认证**: 是

**所需角色**: ADMIN

#### 路径参数

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | string | 是 | 用户ID(UUID) |

#### 请求示例

```http
DELETE /api/v1/users/550e8400-e29b-41d4-a716-446655440000 HTTP/1.1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

```bash
# cURL示例
curl -X DELETE http://localhost:3000/api/v1/users/550e8400-e29b-41d4-a716-446655440000 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### 响应示例

**成功响应 (200)**:
```json
{
  "code": 200,
  "message": "success",
  "data": null,
  "timestamp": "2025-11-15T10:30:00.000Z"
}
```

---

## 附录

### A. 数据类型说明

#### UserRole 枚举
```typescript
enum UserRole {
  USER = 'USER',      // 普通用户
  COACH = 'COACH',    // 教练
  ADMIN = 'ADMIN'     // 管理员
}
```

#### UserStatus 枚举
```typescript
enum UserStatus {
  ACTIVE = 'ACTIVE',      // 激活
  INACTIVE = 'INACTIVE',  // 未激活
  BANNED = 'BANNED'       // 已封禁
}
```

#### UserGender 枚举
```typescript
enum UserGender {
  MALE = 'MALE',      // 男
  FEMALE = 'FEMALE',  // 女
  OTHER = 'OTHER'     // 其他
}
```

---

### B. Postman Collection

导入以下JSON到Postman以快速测试API:

```json
{
  "info": {
    "name": "健身APP API",
    "description": "健身社交与教练预约平台API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "auth": {
    "type": "bearer",
    "bearer": [
      {
        "key": "token",
        "value": "{{jwt_token}}",
        "type": "string"
      }
    ]
  },
  "item": [
    {
      "name": "认证",
      "item": [
        {
          "name": "用户注册",
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"phone\": \"13800138000\",\n  \"password\": \"Password123\",\n  \"nickname\": \"健身爱好者\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{base_url}}/auth/register",
              "host": ["{{base_url}}"],
              "path": ["auth", "register"]
            }
          }
        },
        {
          "name": "用户登录",
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"phone\": \"13800138000\",\n  \"password\": \"Password123\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{base_url}}/auth/login",
              "host": ["{{base_url}}"],
              "path": ["auth", "login"]
            }
          }
        }
      ]
    },
    {
      "name": "用户管理",
      "item": [
        {
          "name": "获取用户列表",
          "request": {
            "method": "GET",
            "header": [],
            "url": {
              "raw": "{{base_url}}/users?page=1&limit=10",
              "host": ["{{base_url}}"],
              "path": ["users"],
              "query": [
                {
                  "key": "page",
                  "value": "1"
                },
                {
                  "key": "limit",
                  "value": "10"
                }
              ]
            }
          }
        },
        {
          "name": "获取当前用户信息",
          "request": {
            "method": "GET",
            "header": [],
            "url": {
              "raw": "{{base_url}}/users/profile",
              "host": ["{{base_url}}"],
              "path": ["users", "profile"]
            }
          }
        },
        {
          "name": "更新当前用户信息",
          "request": {
            "method": "PATCH",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"nickname\": \"新昵称\",\n  \"city\": \"深圳\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{base_url}}/users/profile",
              "host": ["{{base_url}}"],
              "path": ["users", "profile"]
            }
          }
        }
      ]
    }
  ],
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:3000/api/v1"
    },
    {
      "key": "jwt_token",
      "value": ""
    }
  ]
}
```

---

### C. 常见问题

**Q: Token过期怎么办?**
A: Token过期后需要重新调用登录接口获取新token。

**Q: 如何测试需要管理员权限的接口?**
A: 需要先在数据库中将用户的role字段设置为'ADMIN',或通过seed数据创建管理员账号。

**Q: 密码有什么要求?**
A: 密码必须6-20位,且包含至少一个大写字母、一个小写字母和一个数字。

**Q: 手机号格式有什么要求?**
A: 目前只支持中国大陆手机号(11位数字,1开头)。

---

### D. 更新日志

#### v1.0.0 (2025-11-15)
- ✅ 完成用户认证模块(注册、登录)
- ✅ 完成用户管理模块(CRUD、分页查询)
- ✅ 集成Swagger API文档
- ✅ 实现JWT认证和角色权限控制
- ✅ 统一响应格式和错误处理

---

**文档维护**: 开发团队
**技术支持**: [提交Issue](https://github.com/your-repo/issues)
