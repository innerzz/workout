# API 使用示例

本文档提供了健身APP各个API接口的使用示例。

## 基础URL

```
http://localhost:3000/api/v1
```

## 认证相关

### 1. 用户注册

**请求:**
```bash
POST /auth/register
Content-Type: application/json

{
  "phone": "13800138000",
  "password": "password123",
  "nickName": "健身达人"
}
```

**响应:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "phone": "13800138000",
    "nickName": "健身达人",
    "avatar": null,
    "role": "user"
  }
}
```

### 2. 用户登录

**请求:**
```bash
POST /auth/login
Content-Type: application/json

{
  "phone": "13800138000",
  "password": "password123"
}
```

**响应:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "phone": "13800138000",
    "nickName": "健身达人",
    "avatar": null,
    "role": "user"
  }
}
```

### 3. 微信登录 (待实现)

**请求:**
```bash
POST /auth/wechat-login
Content-Type: application/json

{
  "code": "微信授权code",
  "nickName": "微信昵称",
  "avatar": "头像URL"
}
```

### 4. 发送验证码 (待实现)

**请求:**
```bash
POST /auth/phone-verify
Content-Type: application/json

{
  "phone": "13800138000"
}
```

## 用户管理

### 1. 获取用户列表

**请求:**
```bash
GET /users
Authorization: Bearer {access_token}
```

**响应:**
```json
[
  {
    "id": "uuid",
    "phone": "13800138000",
    "nickName": "健身达人",
    "avatar": null,
    "role": "user",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

### 2. 获取单个用户

**请求:**
```bash
GET /users/{userId}
Authorization: Bearer {access_token}
```

### 3. 更新用户信息

**请求:**
```bash
PATCH /users/{userId}
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "nickName": "新昵称",
  "avatar": "头像URL",
  "bio": "个人简介",
  "city": "北京"
}
```

### 4. 删除用户

**请求:**
```bash
DELETE /users/{userId}
Authorization: Bearer {access_token}
```

## 教练相关 (待实现)

### 1. 创建教练档案

**请求:**
```bash
POST /coaches
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "description": "10年健身教练经验",
  "certifications": ["ACSM认证", "NSCA认证"],
  "specialties": ["增肌", "减脂", "体态矫正"],
  "yearsOfExperience": 10,
  "city": "北京",
  "hourlyRate": 300
}
```

### 2. 获取教练列表

**请求:**
```bash
GET /coaches?city=北京&specialty=增肌
```

### 3. 获取教练详情

**请求:**
```bash
GET /coaches/{coachId}
```

## 课程相关 (待实现)

### 1. 创建课程

**请求:**
```bash
POST /courses
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "title": "私教增肌课程",
  "description": "针对增肌的专业训练课程",
  "price": 300,
  "durationMinutes": 60,
  "level": "beginner",
  "tags": ["增肌", "力量训练"],
  "maxStudents": 1,
  "isOnline": false,
  "location": "朝阳区健身房"
}
```

### 2. 获取课程列表

**请求:**
```bash
GET /courses?level=beginner&isOnline=true
```

### 3. 购买课程

**请求:**
```bash
POST /orders
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "courseId": "课程ID",
  "paymentMethod": "wechat"
}
```

## 社交相关 (待实现)

### 1. 发布动态

**请求:**
```bash
POST /posts
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "content": "今天完成了5公里跑步!",
  "type": "mixed",
  "images": ["图片URL1", "图片URL2"],
  "tags": ["跑步", "打卡"]
}
```

### 2. 获取动态列表

**请求:**
```bash
GET /posts?page=1&limit=20
```

### 3. 点赞

**请求:**
```bash
POST /posts/{postId}/like
Authorization: Bearer {access_token}
```

### 4. 取消点赞

**请求:**
```bash
DELETE /posts/{postId}/like
Authorization: Bearer {access_token}
```

### 5. 评论

**请求:**
```bash
POST /posts/{postId}/comments
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "content": "加油,坚持就是胜利!"
}
```

### 6. 关注用户

**请求:**
```bash
POST /users/{userId}/follow
Authorization: Bearer {access_token}
```

### 7. 取消关注

**请求:**
```bash
DELETE /users/{userId}/follow
Authorization: Bearer {access_token}
```

## 日历相关 (待实现)

### 1. 获取我的行程

**请求:**
```bash
GET /schedules?startDate=2024-01-01&endDate=2024-01-31
Authorization: Bearer {access_token}
```

### 2. 创建行程评价

**请求:**
```bash
POST /schedules/{scheduleId}/review
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "rating": 5,
  "comment": "教练很专业,课程效果很好!",
  "isAnonymous": false
}
```

## 错误响应

所有API在出错时会返回统一格式的错误信息:

```json
{
  "statusCode": 400,
  "message": "错误信息描述",
  "error": "Bad Request"
}
```

常见状态码:
- 200: 成功
- 201: 创建成功
- 400: 请求参数错误
- 401: 未授权(需要登录)
- 403: 禁止访问(权限不足)
- 404: 资源不存在
- 500: 服务器内部错误

## 分页参数

支持分页的接口使用以下参数:
- `page`: 页码(从1开始)
- `limit`: 每页数量(默认20,最大100)

**示例:**
```bash
GET /posts?page=1&limit=20
```

## 排序参数

支持排序的接口使用以下参数:
- `sortBy`: 排序字段
- `order`: 排序方向(asc/desc)

**示例:**
```bash
GET /courses?sortBy=price&order=asc
```

## 使用Postman测试

建议导入我们提供的Postman Collection (待创建) 进行API测试。

## 使用curl测试示例

### 完整流程示例

```bash
# 1. 注册用户
TOKEN=$(curl -s -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"phone":"13800138000","password":"password123","nickName":"测试"}' \
  | jq -r '.access_token')

# 2. 使用token获取用户列表
curl http://localhost:3000/api/v1/users \
  -H "Authorization: Bearer $TOKEN"

# 3. 更新用户信息
curl -X PATCH http://localhost:3000/api/v1/users/{userId} \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nickName":"新昵称","city":"北京"}'
```

## 注意事项

1. 所有需要认证的接口都需要在Header中携带JWT token
2. token格式: `Authorization: Bearer {access_token}`
3. token默认有效期为7天
4. 文件上传接口使用 `multipart/form-data` 格式
5. 所有时间字段使用ISO 8601格式

## 后续开发

以下功能正在开发中:
- [ ] 支付接口
- [ ] 文件上传
- [ ] 实时消息
- [ ] 数据统计
- [ ] 搜索功能
