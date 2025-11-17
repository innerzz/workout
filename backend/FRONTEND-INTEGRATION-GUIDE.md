# 前后端联调指南 - 教练申请与审批功能

**版本**: v1.0
**更新日期**: 2025-11-18
**后端负责人**: 小后
**适用前端框架**: React / Vue / 微信小程序

---

## 📋 目录

- [1. 功能概述](#1-功能概述)
- [2. 前置准备](#2-前置准备)
- [3. API 接口文档](#3-api-接口文档)
- [4. 前端页面设计建议](#4-前端页面设计建议)
- [5. 完整流程示例代码](#5-完整流程示例代码)
- [6. 错误处理](#6-错误处理)
- [7. 联调步骤](#7-联调步骤)
- [8. 常见问题 FAQ](#8-常见问题-faq)

---

## 1. 功能概述

### 1.1 业务流程

```
普通用户 → 填写教练申请表单 → 提交申请 → 等待审批
                                      ↓
                              管理员查看申请列表
                                      ↓
                            管理员审批(通过/拒绝)
                                      ↓
                          用户角色升级为 coach
                                      ↓
                    系统自动创建教练档案 + IM账号 + ES索引
```

### 1.2 涉及的页面

| 页面 | 路由建议 | 用户角色 | 说明 |
|------|----------|----------|------|
| 教练申请页 | `/apply-coach` | user | 普通用户填写申请表单 |
| 我的申请状态页 | `/my-application` | user | 查看自己的申请进度 |
| 管理员审批列表页 | `/admin/applications` | admin | 管理员查看所有待审批申请 |
| 管理员审批详情页 | `/admin/applications/:id` | admin | 审批单个申请 |

### 1.3 涉及的 API

| API | 方法 | 角色 | 说明 |
|-----|------|------|------|
| `/api/v1/auth/login` | POST | 所有 | 用户登录 |
| `/api/v1/coach-applications` | POST | user | 创建教练申请 |
| `/api/v1/coach-applications/my` | GET | user | 查询我的申请状态 |
| `/api/v1/admin/coach-applications` | GET | admin | 管理员查询所有申请 |
| `/api/v1/admin/coach-applications/:id/approve` | POST | admin | 审批通过 |
| `/api/v1/admin/coach-applications/:id/reject` | POST | admin | 审批拒绝 |

---

## 2. 前置准备

### 2.1 后端环境信息

```javascript
// 开发环境
const API_BASE_URL = 'http://localhost:3000/api/v1';

// 生产环境(待定)
// const API_BASE_URL = 'https://api.yourapp.com/api/v1';
```

### 2.2 测试账号

```javascript
// 普通用户账号
const USER_CREDENTIALS = {
  phone: '13800138001',
  password: 'password123'
};

// 管理员账号
const ADMIN_CREDENTIALS = {
  phone: '13900139001',
  password: 'password123'
};
```

### 2.3 API 文档地址

- **Swagger UI**: http://localhost:3000/api-docs
- **OpenAPI JSON**: http://localhost:3000/api-docs-json

### 2.4 图片上传说明

**当前阶段**: 暂时使用 Mock 图片 URL
```javascript
// 示例资质证书 URL
const mockCertifications = [
  'https://oss.example.com/cert-1.jpg',
  'https://oss.example.com/cert-2.jpg'
];
```

**未来版本**: 将接入阿里云 OSS,前端直传
```javascript
// 未来的上传流程
// 1. 调用后端获取 STS 临时凭证
const sts = await fetch('/api/v1/upload/sts');
// 2. 使用 STS 直传 OSS
const url = await uploadToOSS(file, sts);
// 3. 将 URL 提交到申请表单
```

---

## 3. API 接口文档

### 3.1 用户登录

**接口**: `POST /api/v1/auth/login`

**请求参数**:
```typescript
interface LoginRequest {
  phone: string;      // 手机号
  password: string;   // 密码
}
```

**请求示例**:
```javascript
const response = await fetch('http://localhost:3000/api/v1/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    phone: '13800138001',
    password: 'password123'
  })
});

const result = await response.json();
```

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "tokenType": "Bearer",
    "expiresIn": 7200,
    "user": {
      "id": "9446ea8c-aa1f-43e5-af70-3da5abacf9e8",
      "phone": "13800138001",
      "nickname": "E2E Test User",
      "role": "user",
      "status": "active"
    }
  }
}
```

**重要字段说明**:
- `accessToken`: JWT Token,有效期 2 小时,后续请求需在 Header 中携带
- `user.role`: 用户角色,`user`(普通用户) / `coach`(教练) / `admin`(管理员)

---

### 3.2 创建教练申请

**接口**: `POST /api/v1/coach-applications`

**权限**: 需要登录,角色为 `user`

**请求头**:
```javascript
{
  'Content-Type': 'application/json',
  'Authorization': 'Bearer <accessToken>'
}
```

**请求参数**:
```typescript
interface CreateApplicationRequest {
  realName: string;           // 真实姓名,必填,2-50字符
  bio: string;                // 个人简介,必填,10-500字符
  certifications: string[];   // 资质证书图片 URL 数组,必填,至少1张
}
```

**请求示例**:
```javascript
const response = await fetch('http://localhost:3000/api/v1/coach-applications', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${accessToken}`
  },
  body: JSON.stringify({
    realName: '张伟',
    bio: '专业健身教练,拥有10年健身指导经验,擅长力量训练和有氧训练',
    certifications: [
      'https://oss.example.com/cert-1.jpg',
      'https://oss.example.com/cert-2.jpg'
    ]
  })
});

const result = await response.json();
```

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "739b5af6-d73c-4ace-a46d-107e94ae1526",
    "userId": "9446ea8c-aa1f-43e5-af70-3da5abacf9e8",
    "realName": "张伟",
    "bio": "专业健身教练,拥有10年健身指导经验...",
    "certifications": [
      "https://oss.example.com/cert-1.jpg",
      "https://oss.example.com/cert-2.jpg"
    ],
    "status": "pending",
    "createdAt": "2025-11-17T16:54:28.449Z"
  }
}
```

**状态说明**:
- `pending`: 待审批
- `approved`: 已通过
- `rejected`: 已拒绝

---

### 3.3 查询我的申请状态

**接口**: `GET /api/v1/coach-applications/my`

**权限**: 需要登录,角色为 `user`

**请求头**:
```javascript
{
  'Authorization': 'Bearer <accessToken>'
}
```

**请求示例**:
```javascript
const response = await fetch('http://localhost:3000/api/v1/coach-applications/my', {
  headers: {
    'Authorization': `Bearer ${accessToken}`
  }
});

const result = await response.json();
```

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "739b5af6-d73c-4ace-a46d-107e94ae1526",
    "userId": "9446ea8c-aa1f-43e5-af70-3da5abacf9e8",
    "realName": "张伟",
    "bio": "专业健身教练...",
    "certifications": ["..."],
    "status": "pending",
    "rejectReason": null,
    "reviewedBy": null,
    "reviewedAt": null,
    "createdAt": "2025-11-17T16:54:28.449Z",
    "updatedAt": "2025-11-17T16:54:28.449Z"
  }
}
```

**特殊情况**:
- 如果用户从未申请过,返回 `404`,前端应引导用户去申请页面
- 如果申请被拒绝,`rejectReason` 字段会有拒绝原因

---

### 3.4 管理员 - 查询所有申请

**接口**: `GET /api/v1/admin/coach-applications`

**权限**: 需要登录,角色为 `admin`

**请求参数**:
```typescript
interface GetApplicationsQuery {
  status?: 'pending' | 'approved' | 'rejected';  // 可选,筛选状态
  page?: number;    // 可选,页码,默认 1
  limit?: number;   // 可选,每页数量,默认 20
}
```

**请求示例**:
```javascript
// 查询待审批的申请
const response = await fetch('http://localhost:3000/api/v1/admin/coach-applications?status=pending&page=1&limit=20', {
  headers: {
    'Authorization': `Bearer ${adminToken}`
  }
});

const result = await response.json();
```

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "items": [
      {
        "id": "739b5af6-d73c-4ace-a46d-107e94ae1526",
        "userId": "9446ea8c-aa1f-43e5-af70-3da5abacf9e8",
        "realName": "张伟",
        "bio": "专业健身教练...",
        "certifications": ["..."],
        "status": "pending",
        "createdAt": "2025-11-17T16:54:28.449Z",
        "user": {
          "phone": "13800138001",
          "nickname": "E2E Test User"
        }
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 20
  }
}
```

---

### 3.5 管理员 - 审批通过

**接口**: `POST /api/v1/admin/coach-applications/:id/approve`

**权限**: 需要登录,角色为 `admin`

**请求头**:
```javascript
{
  'Content-Type': 'application/json',
  'Authorization': 'Bearer <adminToken>'
}
```

**请求参数**:
```typescript
interface ApproveApplicationRequest {
  latitude: number;   // 纬度,必填,范围 -90 到 90
  longitude: number;  // 经度,必填,范围 -180 到 180
  areaCode: string;   // 行政区划代码,必填,6位数字
}
```

**请求示例**:
```javascript
const response = await fetch('http://localhost:3000/api/v1/admin/coach-applications/739b5af6-d73c-4ace-a46d-107e94ae1526/approve', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${adminToken}`
  },
  body: JSON.stringify({
    latitude: 39.9042,    // 北京天安门坐标
    longitude: 116.4074,
    areaCode: '110101'    // 北京市东城区
  })
});

const result = await response.json();
```

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "739b5af6-d73c-4ace-a46d-107e94ae1526",
    "userId": "9446ea8c-aa1f-43e5-af70-3da5abacf9e8",
    "realName": "张伟",
    "status": "approved",
    "reviewedBy": "a92feb7b-b058-4437-af84-f6bffab182e3",
    "reviewedAt": "2025-11-17T16:55:12.445Z"
  }
}
```

**重要说明**:
- 审批通过后,系统会自动执行以下操作:
  1. 更新申请状态为 `approved`
  2. 创建教练档案 (coach_profiles)
  3. 用户角色升级为 `coach`
  4. 自动注册融云 IM 账号
  5. 写入 Elasticsearch 索引(用于 LBS 搜索)

---

### 3.6 管理员 - 审批拒绝

**接口**: `POST /api/v1/admin/coach-applications/:id/reject`

**权限**: 需要登录,角色为 `admin`

**请求头**:
```javascript
{
  'Content-Type': 'application/json',
  'Authorization': 'Bearer <adminToken>'
}
```

**请求参数**:
```typescript
interface RejectApplicationRequest {
  rejectReason: string;  // 拒绝原因,必填,10-200字符
}
```

**请求示例**:
```javascript
const response = await fetch('http://localhost:3000/api/v1/admin/coach-applications/739b5af6-d73c-4ace-a46d-107e94ae1526/reject', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${adminToken}`
  },
  body: JSON.stringify({
    rejectReason: '资质证书不清晰,请重新上传高清证书'
  })
});

const result = await response.json();
```

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "739b5af6-d73c-4ace-a46d-107e94ae1526",
    "status": "rejected",
    "rejectReason": "资质证书不清晰,请重新上传高清证书",
    "reviewedBy": "a92feb7b-b058-4437-af84-f6bffab182e3",
    "reviewedAt": "2025-11-17T17:00:00.000Z"
  }
}
```

---

## 4. 前端页面设计建议

### 4.1 教练申请页 (`/apply-coach`)

**页面元素**:
```jsx
<ApplyCoachPage>
  <Form>
    <Input name="realName" label="真实姓名" required maxLength={50} />
    <Textarea name="bio" label="个人简介" required maxLength={500} rows={5} />
    <ImageUploader
      name="certifications"
      label="资质证书"
      required
      multiple
      min={1}
      max={5}
      accept="image/*"
    />
    <Button type="submit">提交申请</Button>
  </Form>
</ApplyCoachPage>
```

**交互流程**:
1. 用户填写表单
2. 前端校验(必填项、长度限制)
3. 调用 `POST /api/v1/coach-applications`
4. 成功后跳转到"我的申请状态"页面

**错误处理**:
- 如果用户已经是教练(`role === 'coach'`),显示提示:"您已经是教练,无需重复申请"
- 如果用户已有待审批的申请,显示提示:"您已有待审批的申请,请耐心等待"

---

### 4.2 我的申请状态页 (`/my-application`)

**页面元素**:
```jsx
<MyApplicationPage>
  {application.status === 'pending' && (
    <StatusCard status="待审批">
      <p>申请时间: {application.createdAt}</p>
      <p>您的申请正在审核中,请耐心等待...</p>
    </StatusCard>
  )}

  {application.status === 'approved' && (
    <StatusCard status="已通过">
      <p>恭喜!您已成为认证教练</p>
      <p>审批时间: {application.reviewedAt}</p>
      <Button onClick={() => navigate('/coach/profile')}>
        完善教练信息
      </Button>
    </StatusCard>
  )}

  {application.status === 'rejected' && (
    <StatusCard status="已拒绝">
      <p>拒绝原因: {application.rejectReason}</p>
      <Button onClick={() => navigate('/apply-coach')}>
        重新申请
      </Button>
    </StatusCard>
  )}
</MyApplicationPage>
```

**轮询建议**:
```javascript
// 如果状态是 pending,每 30 秒轮询一次
useEffect(() => {
  if (application.status === 'pending') {
    const timer = setInterval(() => {
      fetchMyApplication();
    }, 30000);
    return () => clearInterval(timer);
  }
}, [application.status]);
```

---

### 4.3 管理员审批列表页 (`/admin/applications`)

**页面元素**:
```jsx
<AdminApplicationsPage>
  <Tabs>
    <Tab label="待审批" value="pending" />
    <Tab label="已通过" value="approved" />
    <Tab label="已拒绝" value="rejected" />
  </Tabs>

  <Table>
    <TableHeader>
      <th>申请人</th>
      <th>真实姓名</th>
      <th>手机号</th>
      <th>申请时间</th>
      <th>操作</th>
    </TableHeader>
    <TableBody>
      {applications.map(app => (
        <TableRow key={app.id}>
          <td>{app.user.nickname}</td>
          <td>{app.realName}</td>
          <td>{app.user.phone}</td>
          <td>{formatDate(app.createdAt)}</td>
          <td>
            <Button onClick={() => navigate(`/admin/applications/${app.id}`)}>
              查看详情
            </Button>
          </td>
        </TableRow>
      ))}
    </TableBody>
  </Table>

  <Pagination
    current={page}
    total={total}
    pageSize={limit}
    onChange={handlePageChange}
  />
</AdminApplicationsPage>
```

---

### 4.4 管理员审批详情页 (`/admin/applications/:id`)

**页面元素**:
```jsx
<AdminApplicationDetailPage>
  <ApplicationDetail>
    <Field label="真实姓名">{application.realName}</Field>
    <Field label="个人简介">{application.bio}</Field>
    <Field label="资质证书">
      <ImageGallery images={application.certifications} />
    </Field>
    <Field label="申请时间">{formatDate(application.createdAt)}</Field>
  </ApplicationDetail>

  {application.status === 'pending' && (
    <ActionButtons>
      <Button
        type="primary"
        onClick={handleApprove}
      >
        通过审批
      </Button>
      <Button
        type="danger"
        onClick={handleReject}
      >
        拒绝申请
      </Button>
    </ActionButtons>
  )}

  <ApproveModal
    visible={showApproveModal}
    onOk={handleApproveSubmit}
    onCancel={handleApproveCancel}
  >
    <Form>
      <Input name="latitude" label="纬度" type="number" step="0.000001" />
      <Input name="longitude" label="经度" type="number" step="0.000001" />
      <Input name="areaCode" label="行政区划代码" maxLength={6} />
      <LocationPicker onSelect={handleLocationSelect} />
    </Form>
  </ApproveModal>

  <RejectModal
    visible={showRejectModal}
    onOk={handleRejectSubmit}
    onCancel={handleRejectCancel}
  >
    <Textarea
      name="rejectReason"
      label="拒绝原因"
      required
      maxLength={200}
    />
  </RejectModal>
</AdminApplicationDetailPage>
```

**地图选点建议**:
```javascript
// 推荐使用高德地图或百度地图的选点组件
import { Map, Marker } from 'react-amap';

function LocationPicker({ onSelect }) {
  const [position, setPosition] = useState([116.4074, 39.9042]);

  const handleMapClick = (e) => {
    const { lng, lat } = e.lnglat;
    setPosition([lng, lat]);

    // 逆地理编码获取行政区划代码
    geocoder.getAddress([lng, lat], (status, result) => {
      const areaCode = result.regeocode.addressComponent.adcode;
      onSelect({ latitude: lat, longitude: lng, areaCode });
    });
  };

  return (
    <Map center={position} onClick={handleMapClick}>
      <Marker position={position} />
    </Map>
  );
}
```

---

## 5. 完整流程示例代码

### 5.1 React 示例

```typescript
// src/services/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api/v1',
  timeout: 10000,
});

// 请求拦截器 - 添加 Token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器 - 统一处理错误
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      // Token 过期,跳转登录页
      localStorage.removeItem('accessToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

```typescript
// src/services/coachApplicationService.ts
import api from './api';

export interface CreateApplicationDto {
  realName: string;
  bio: string;
  certifications: string[];
}

export interface ApproveApplicationDto {
  latitude: number;
  longitude: number;
  areaCode: string;
}

export interface RejectApplicationDto {
  rejectReason: string;
}

// 创建教练申请
export const createApplication = (data: CreateApplicationDto) => {
  return api.post('/coach-applications', data);
};

// 查询我的申请状态
export const getMyApplication = () => {
  return api.get('/coach-applications/my');
};

// 管理员 - 查询所有申请
export const getApplications = (params?: {
  status?: string;
  page?: number;
  limit?: number;
}) => {
  return api.get('/admin/coach-applications', { params });
};

// 管理员 - 审批通过
export const approveApplication = (id: string, data: ApproveApplicationDto) => {
  return api.post(`/admin/coach-applications/${id}/approve`, data);
};

// 管理员 - 审批拒绝
export const rejectApplication = (id: string, data: RejectApplicationDto) => {
  return api.post(`/admin/coach-applications/${id}/reject`, data);
};
```

```tsx
// src/pages/ApplyCoach.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createApplication } from '../services/coachApplicationService';
import { message } from 'antd';

export default function ApplyCoach() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    realName: '',
    bio: '',
    certifications: []
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 前端校验
    if (!form.realName || form.realName.length < 2) {
      message.error('请输入真实姓名(至少2个字符)');
      return;
    }

    if (!form.bio || form.bio.length < 10) {
      message.error('请输入个人简介(至少10个字符)');
      return;
    }

    if (form.certifications.length === 0) {
      message.error('请至少上传1张资质证书');
      return;
    }

    try {
      setLoading(true);
      const result = await createApplication(form);

      if (result.code === 200) {
        message.success('申请提交成功,请耐心等待审批');
        navigate('/my-application');
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || '申请失败,请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="apply-coach-page">
      <h1>申请成为教练</h1>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>真实姓名 *</label>
          <input
            type="text"
            value={form.realName}
            onChange={(e) => setForm({ ...form, realName: e.target.value })}
            maxLength={50}
            required
          />
        </div>

        <div className="form-group">
          <label>个人简介 *</label>
          <textarea
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            maxLength={500}
            rows={5}
            required
          />
        </div>

        <div className="form-group">
          <label>资质证书 *</label>
          {/* 临时使用 Mock URL */}
          <button
            type="button"
            onClick={() => {
              setForm({
                ...form,
                certifications: [
                  'https://oss.example.com/cert-1.jpg',
                  'https://oss.example.com/cert-2.jpg'
                ]
              });
            }}
          >
            添加示例证书
          </button>
          <div className="cert-list">
            {form.certifications.map((url, index) => (
              <img key={index} src={url} alt={`证书${index + 1}`} />
            ))}
          </div>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? '提交中...' : '提交申请'}
        </button>
      </form>
    </div>
  );
}
```

```tsx
// src/pages/MyApplication.tsx
import React, { useEffect, useState } from 'react';
import { getMyApplication } from '../services/coachApplicationService';
import { message } from 'antd';

export default function MyApplication() {
  const [application, setApplication] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchApplication = async () => {
    try {
      const result = await getMyApplication();
      if (result.code === 200) {
        setApplication(result.data);
      }
    } catch (error: any) {
      if (error.response?.status === 404) {
        message.info('您还未提交申请');
      } else {
        message.error('获取申请状态失败');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplication();

    // 如果是待审批状态,每 30 秒轮询一次
    const timer = setInterval(() => {
      if (application?.status === 'pending') {
        fetchApplication();
      }
    }, 30000);

    return () => clearInterval(timer);
  }, [application?.status]);

  if (loading) return <div>加载中...</div>;
  if (!application) return <div>您还未提交申请</div>;

  return (
    <div className="my-application-page">
      <h1>我的申请状态</h1>

      <div className={`status-card status-${application.status}`}>
        {application.status === 'pending' && (
          <>
            <h2>⏳ 待审批</h2>
            <p>申请时间: {new Date(application.createdAt).toLocaleString()}</p>
            <p>您的申请正在审核中,请耐心等待...</p>
          </>
        )}

        {application.status === 'approved' && (
          <>
            <h2>✅ 已通过</h2>
            <p>恭喜!您已成为认证教练</p>
            <p>审批时间: {new Date(application.reviewedAt).toLocaleString()}</p>
          </>
        )}

        {application.status === 'rejected' && (
          <>
            <h2>❌ 已拒绝</h2>
            <p>拒绝原因: {application.rejectReason}</p>
            <button onClick={() => window.location.href = '/apply-coach'}>
              重新申请
            </button>
          </>
        )}
      </div>

      <div className="application-detail">
        <h3>申请信息</h3>
        <p><strong>真实姓名:</strong> {application.realName}</p>
        <p><strong>个人简介:</strong> {application.bio}</p>
        <div>
          <strong>资质证书:</strong>
          <div className="cert-gallery">
            {application.certifications.map((url: string, index: number) => (
              <img key={index} src={url} alt={`证书${index + 1}`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
```

```tsx
// src/pages/admin/Applications.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getApplications } from '../../services/coachApplicationService';
import { Table, Tabs, Pagination, message } from 'antd';

export default function AdminApplications() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('pending');
  const [applications, setApplications] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [loading, setLoading] = useState(false);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const result = await getApplications({ status, page, limit });

      if (result.code === 200) {
        setApplications(result.data.items);
        setTotal(result.data.total);
      }
    } catch (error) {
      message.error('获取申请列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [status, page]);

  const columns = [
    {
      title: '申请人',
      dataIndex: ['user', 'nickname'],
      key: 'nickname',
    },
    {
      title: '真实姓名',
      dataIndex: 'realName',
      key: 'realName',
    },
    {
      title: '手机号',
      dataIndex: ['user', 'phone'],
      key: 'phone',
    },
    {
      title: '申请时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (text: string) => new Date(text).toLocaleString(),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <button onClick={() => navigate(`/admin/applications/${record.id}`)}>
          查看详情
        </button>
      ),
    },
  ];

  return (
    <div className="admin-applications-page">
      <h1>教练申请管理</h1>

      <Tabs
        activeKey={status}
        onChange={(key) => {
          setStatus(key);
          setPage(1);
        }}
        items={[
          { key: 'pending', label: '待审批' },
          { key: 'approved', label: '已通过' },
          { key: 'rejected', label: '已拒绝' },
        ]}
      />

      <Table
        columns={columns}
        dataSource={applications}
        loading={loading}
        pagination={false}
        rowKey="id"
      />

      <Pagination
        current={page}
        total={total}
        pageSize={limit}
        onChange={(newPage) => setPage(newPage)}
        showSizeChanger={false}
      />
    </div>
  );
}
```

---

### 5.2 微信小程序示例

```javascript
// utils/request.js
const BASE_URL = 'http://localhost:3000/api/v1';

function request(options) {
  return new Promise((resolve, reject) => {
    const token = wx.getStorageSync('accessToken');

    wx.request({
      url: `${BASE_URL}${options.url}`,
      method: options.method || 'GET',
      data: options.data,
      header: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
        ...options.header
      },
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data);
        } else if (res.statusCode === 401) {
          // Token 过期
          wx.removeStorageSync('accessToken');
          wx.navigateTo({ url: '/pages/login/login' });
          reject(new Error('请先登录'));
        } else {
          reject(new Error(res.data.message || '请求失败'));
        }
      },
      fail: (err) => {
        reject(err);
      }
    });
  });
}

module.exports = { request };
```

```javascript
// pages/apply-coach/apply-coach.js
const { request } = require('../../utils/request');

Page({
  data: {
    realName: '',
    bio: '',
    certifications: []
  },

  onInputChange(e) {
    const { field } = e.currentTarget.dataset;
    this.setData({
      [field]: e.detail.value
    });
  },

  // 临时使用 Mock 图片
  addMockCertifications() {
    this.setData({
      certifications: [
        'https://oss.example.com/cert-1.jpg',
        'https://oss.example.com/cert-2.jpg'
      ]
    });
  },

  async handleSubmit() {
    const { realName, bio, certifications } = this.data;

    // 前端校验
    if (!realName || realName.length < 2) {
      wx.showToast({ title: '请输入真实姓名', icon: 'none' });
      return;
    }

    if (!bio || bio.length < 10) {
      wx.showToast({ title: '请输入个人简介(至少10字)', icon: 'none' });
      return;
    }

    if (certifications.length === 0) {
      wx.showToast({ title: '请至少上传1张资质证书', icon: 'none' });
      return;
    }

    try {
      wx.showLoading({ title: '提交中...' });

      const result = await request({
        url: '/coach-applications',
        method: 'POST',
        data: { realName, bio, certifications }
      });

      if (result.code === 200) {
        wx.showToast({ title: '申请提交成功', icon: 'success' });
        setTimeout(() => {
          wx.navigateTo({ url: '/pages/my-application/my-application' });
        }, 1500);
      }
    } catch (error) {
      wx.showToast({ title: error.message || '申请失败', icon: 'none' });
    } finally {
      wx.hideLoading();
    }
  }
});
```

---

## 6. 错误处理

### 6.1 统一错误格式

所有错误响应都遵循以下格式:

```json
{
  "code": 400,
  "errorCode": "INVALID_PARAM",
  "message": "参数验证失败",
  "error": "BadRequestException",
  "path": "/api/v1/coach-applications",
  "method": "POST",
  "timestamp": "2025-11-17T16:00:00.000Z"
}
```

### 6.2 常见错误码

| HTTP状态码 | errorCode | message | 说明 | 前端处理建议 |
|-----------|-----------|---------|------|-------------|
| 400 | INVALID_PARAM | 参数验证失败 | 请求参数不符合要求 | 显示具体字段错误提示 |
| 401 | UNAUTHORIZED | 未授权 | Token 无效或过期 | 跳转登录页 |
| 403 | FORBIDDEN | 无权限 | 角色权限不足 | 提示"无权限访问" |
| 404 | RESOURCE_NOT_FOUND | 资源不存在 | 申请记录不存在 | 提示"未找到相关记录" |
| 409 | CONFLICT | 资源冲突 | 重复申请 | 提示"您已提交过申请" |
| 500 | INTERNAL_SERVER_ERROR | 服务器错误 | 后端异常 | 提示"服务异常,请稍后重试" |

### 6.3 错误处理示例

```typescript
// React 错误处理
try {
  const result = await createApplication(formData);
  message.success('申请提交成功');
} catch (error: any) {
  const errorData = error.response?.data;

  switch (errorData?.code) {
    case 400:
      message.error(`参数错误: ${errorData.message}`);
      break;
    case 401:
      message.error('请先登录');
      navigate('/login');
      break;
    case 409:
      message.error('您已提交过申请,请勿重复提交');
      break;
    default:
      message.error(errorData?.message || '申请失败,请重试');
  }
}
```

---

## 7. 联调步骤

### 7.1 环境准备

**Step 1**: 确认后端服务已启动
```bash
# 在后端项目目录下执行
cd d:\claude project\workoutPlan\backend
npm run start:dev

# 看到以下输出表示启动成功:
# 🚀 应用程序正在运行在: http://localhost:3000
# 📚 API文档地址: http://localhost:3000/api-docs
```

**Step 2**: 访问 Swagger 文档验证
```
浏览器打开: http://localhost:3000/api-docs
```

**Step 3**: 创建测试账号
```bash
# 在后端项目目录下执行
npm run script:create-test-users

# 会自动创建:
# - 普通用户: 13800138001 / password123
# - 管理员: 13900139001 / password123
```

---

### 7.2 前端环境配置

**Step 1**: 配置 API Base URL
```typescript
// src/config/api.ts
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api/v1';
```

**Step 2**: 配置跨域(如需要)
```javascript
// React: package.json
{
  "proxy": "http://localhost:3000"
}

// 或使用 axios 直接配置
axios.defaults.baseURL = 'http://localhost:3000/api/v1';
```

---

### 7.3 联调测试流程

#### 测试用例 1: 用户申请成为教练

1. **登录普通用户**
   ```bash
   POST /api/v1/auth/login
   Body: { "phone": "13800138001", "password": "password123" }
   ```
   期望: 返回 accessToken

2. **提交教练申请**
   ```bash
   POST /api/v1/coach-applications
   Header: Authorization: Bearer <token>
   Body: {
     "realName": "张伟",
     "bio": "专业健身教练,拥有10年经验",
     "certifications": ["https://oss.example.com/cert-1.jpg"]
   }
   ```
   期望: 返回申请记录,status 为 pending

3. **查询申请状态**
   ```bash
   GET /api/v1/coach-applications/my
   Header: Authorization: Bearer <token>
   ```
   期望: 返回刚才创建的申请记录

---

#### 测试用例 2: 管理员审批申请

1. **登录管理员**
   ```bash
   POST /api/v1/auth/login
   Body: { "phone": "13900139001", "password": "password123" }
   ```
   期望: 返回 accessToken,user.role 为 admin

2. **查询待审批列表**
   ```bash
   GET /api/v1/admin/coach-applications?status=pending
   Header: Authorization: Bearer <admin_token>
   ```
   期望: 返回包含刚才创建的申请记录的列表

3. **审批通过**
   ```bash
   POST /api/v1/admin/coach-applications/<application_id>/approve
   Header: Authorization: Bearer <admin_token>
   Body: {
     "latitude": 39.9042,
     "longitude": 116.4074,
     "areaCode": "110101"
   }
   ```
   期望: 返回审批后的记录,status 为 approved

4. **用户再次查询状态**
   ```bash
   GET /api/v1/coach-applications/my
   Header: Authorization: Bearer <user_token>
   ```
   期望: status 变为 approved,有 reviewedBy 和 reviewedAt

5. **用户重新登录**
   ```bash
   POST /api/v1/auth/login
   Body: { "phone": "13800138001", "password": "password123" }
   ```
   期望: user.role 变为 coach

---

#### 测试用例 3: 管理员拒绝申请

1. **普通用户重新申请**
   - 需要先删除之前的申请记录(可联系后端人员执行 SQL)

2. **管理员审批拒绝**
   ```bash
   POST /api/v1/admin/coach-applications/<application_id>/reject
   Header: Authorization: Bearer <admin_token>
   Body: {
     "rejectReason": "资质证书不清晰,请重新上传"
   }
   ```
   期望: status 变为 rejected,有 rejectReason

---

### 7.4 验证数据库

后端提供了数据库查看工具:
```bash
npm run script:view-db
```

会显示:
- users 表(查看角色是否升级为 coach)
- coach_applications 表(查看申请状态)
- coach_profiles 表(查看教练档案是否创建)

---

## 8. 常见问题 FAQ

### Q1: Token 一直提示 401 Unauthorized

**A**: 检查以下几点:
1. Token 是否正确添加到 Header: `Authorization: Bearer <token>`
2. Token 是否过期(有效期 2 小时)
3. Token 前是否有多余的空格或引号
4. 是否使用了正确的用户 Token(管理员接口需要 admin Token)

```javascript
// 正确的 Header 格式
headers: {
  'Authorization': `Bearer ${token}`,  // 注意 Bearer 后有一个空格
  'Content-Type': 'application/json'
}
```

---

### Q2: 创建申请时提示 "null value in column user_id"

**A**: 这个问题已在后端修复(JWT Guard Bug),如果仍然出现:
1. 确认后端已重启(修复后需重启)
2. 确认使用的是最新的 Token(重新登录获取)
3. 联系后端人员确认 `jwt.strategy.ts` 是否已修复

---

### Q3: 审批通过后用户角色没有升级

**A**: 检查以下几点:
1. 后端日志是否显示 "[Five Steps - PG Transaction COMMITTED]"
2. 用户需要**重新登录**才能获取新的 Token(包含新的 role)
3. 前端是否在审批后提示用户重新登录

```javascript
// 审批通过后的处理
if (result.code === 200) {
  message.success('审批成功!');

  // 通知用户重新登录(可选)
  Modal.info({
    title: '提示',
    content: '审批成功,用户需要重新登录才能使用教练功能'
  });
}
```

---

### Q4: 图片上传怎么处理?

**A**: 当前阶段使用 Mock URL:
```javascript
// 临时方案
const certifications = [
  'https://oss.example.com/cert-1.jpg',
  'https://oss.example.com/cert-2.jpg'
];
```

**未来版本**会接入阿里云 OSS:
1. 调用后端获取 STS 临时凭证: `GET /api/v1/upload/sts`
2. 使用 STS 直传 OSS
3. 获取图片 URL 后提交到申请表单

---

### Q5: 管理员审批时的坐标和区划代码怎么获取?

**A**: 推荐使用地图选点组件:

**方案 1**: 高德地图(推荐)
```javascript
import { Map, Marker } from 'react-amap';

// 用户点击地图 → 获取经纬度 → 逆地理编码获取 adcode
geocoder.getAddress([lng, lat], (status, result) => {
  const areaCode = result.regeocode.addressComponent.adcode;
  // areaCode 即为 6 位行政区划代码
});
```

**方案 2**: 百度地图
```javascript
const geocoder = new BMap.Geocoder();
geocoder.getLocation(point, (result) => {
  const areaCode = result.addressComponents.adcode;
});
```

**方案 3**: 手动输入(不推荐)
- 可提供常用城市的区划代码选择器
- 行政区划代码查询: http://www.stats.gov.cn/sj/tjbz/

---

### Q6: 如何测试轮询功能?

**A**:
1. 打开浏览器开发者工具 Network 面板
2. 提交申请后进入"我的申请状态"页面
3. 观察 Network 面板,应该每 30 秒发起一次 `/coach-applications/my` 请求
4. 使用管理员账号审批通过
5. 等待 30 秒,用户页面应自动更新为"已通过"状态

```javascript
// 检查轮询是否生效
useEffect(() => {
  console.log('设置轮询定时器,状态:', application?.status);

  if (application?.status === 'pending') {
    const timer = setInterval(() => {
      console.log('执行轮询查询');
      fetchMyApplication();
    }, 30000);

    return () => {
      console.log('清理轮询定时器');
      clearInterval(timer);
    };
  }
}, [application?.status]);
```

---

### Q7: 如何处理网络错误和超时?

**A**: 在 axios/fetch 拦截器中统一处理:

```typescript
// 响应拦截器
axios.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.code === 'ECONNABORTED') {
      message.error('请求超时,请检查网络');
    } else if (!error.response) {
      message.error('网络错误,请检查网络连接');
    } else if (error.response.status === 401) {
      message.error('登录已过期,请重新登录');
      navigate('/login');
    } else {
      message.error(error.response.data?.message || '请求失败');
    }
    return Promise.reject(error);
  }
);
```

---

### Q8: Five-Step SOP 是什么?审批通过后会发生什么?

**A**: Five-Step SOP 是后端的核心审批流程,会自动执行以下操作:

```
Step 1: 开启数据库事务
Step 2: 更新 coach_applications.status = 'approved'
Step 3: 创建 coach_profiles 记录(教练档案)
Step 4: 更新 users.role = 'COACH'
Step 5: 提交事务
Step 6: 异步注册融云 IM 账号(非阻塞)
Step 7: 异步写入 Elasticsearch 索引(非阻塞)
```

**重要**:
- Steps 1-5 在一个数据库事务中,要么全部成功,要么全部回滚
- Steps 6-7 是异步非阻塞的,失败不影响主流程
- 用户需要**重新登录**才能获取包含新角色的 Token

---

### Q9: 如何调试后端返回的错误信息?

**A**:
1. **查看浏览器 Network 面板**:
   - 点击失败的请求
   - 查看 Response 标签页
   - 找到 `message` 和 `errorCode` 字段

2. **查看后端日志**:
   - 后端日志会显示详细的错误堆栈
   - 联系后端人员提供完整日志

3. **使用 Swagger 测试**:
   - 访问 http://localhost:3000/api-docs
   - 直接在 Swagger UI 中测试 API
   - 查看返回结果

---

### Q10: 前端需要处理哪些边界情况?

**A**:

| 场景 | 检查方式 | 处理建议 |
|------|----------|----------|
| 用户已经是教练 | 检查 `user.role === 'coach'` | 隐藏"申请成为教练"入口 |
| 用户已有待审批申请 | 调用 `/coach-applications/my`,检查 status | 显示"申请审核中",禁止重复申请 |
| Token 过期 | 拦截器捕获 401 | 跳转登录页 |
| 网络错误 | catch 网络异常 | 显示友好提示,提供重试按钮 |
| 申请被拒绝 | status === 'rejected' | 显示拒绝原因,提供重新申请按钮 |
| 管理员误操作 | 审批前二次确认 | 使用 Modal 确认对话框 |

---

## 📞 联系方式

如有疑问,请联系:

- **后端负责人**: 小后
- **后端项目地址**: `d:\claude project\workoutPlan\backend`
- **API 文档**: http://localhost:3000/api-docs
- **测试报告**: [E2E-TEST-RESULT.md](./E2E-TEST-RESULT.md)

---

## 📚 相关文档

- [M1-COACH-DELIVERY.md](./M1-COACH-DELIVERY.md) - M1 模块交付文档
- [E2E-TEST-RESULT.md](./E2E-TEST-RESULT.md) - E2E 测试报告
- [E2E-M1-M3-TEST-REPORT.md](./E2E-M1-M3-TEST-REPORT.md) - 详细测试指南

---

**文档版本**: v1.0
**最后更新**: 2025-11-18
**维护者**: 小后
