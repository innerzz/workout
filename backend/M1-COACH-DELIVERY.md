# M1 Coach Management - Delivery Document

**Sprint**: S0.P20
**Delivery Time**: 2025-11-17 07:46 AM
**Status**: ✅ READY FOR FRONTEND INTEGRATION

---

## 🎯 Core Features Delivered

### 1. Database Schema (PG)
- ✅ `coach_applications` table created
- ✅ `coach_profiles` table created with latitude/longitude fields
- ✅ Migration executed successfully

### 2. User-Side APIs
- ✅ `POST /api/v1/coach-applications` - Submit coach application
- ✅ `GET /api/v1/coach-applications/my` - Get my application status

### 3. Admin-Side APIs
- ✅ `GET /api/v1/admin/coach-applications` - List all applications (with filtering & pagination)
- ✅ `POST /api/v1/admin/coach-applications/:id/approve` - **CORE: Five-Step SOP**
- ✅ `POST /api/v1/admin/coach-applications/:id/reject` - Reject application

---

## 📡 API Endpoints

### Base URL
```
http://localhost:3000/api/v1
```

### Authentication
All endpoints require JWT token:
```
Authorization: Bearer <JWT_TOKEN>
```

---

## 🔹 User APIs

### 1. Submit Coach Application
**Endpoint**: `POST /coach-applications`

**Request Body**:
```json
{
  "realName": "Zhang Wei",
  "bio": "5 years fitness coaching experience with specialization in strength training",
  "certifications": [
    "https://oss.example.com/cert1.jpg",
    "https://oss.example.com/cert2.jpg"
  ]
}
```

**Response** (201):
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "userId": "cadb7041-ecc5-4d71-b5df-7d18a6627e16",
    "realName": "Zhang Wei",
    "bio": "5 years fitness coaching experience",
    "certifications": ["https://oss.example.com/cert1.jpg"],
    "status": "pending",
    "rejectReason": null,
    "reviewedBy": null,
    "reviewedAt": null,
    "createdAt": "2025-11-17T07:46:00.000Z",
    "updatedAt": "2025-11-17T07:46:00.000Z"
  }
}
```

---

### 2. Get My Application
**Endpoint**: `GET /coach-applications/my`

**Response** (200):
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "userId": "cadb7041-ecc5-4d71-b5df-7d18a6627e16",
    "realName": "Zhang Wei",
    "bio": "5 years fitness coaching experience",
    "status": "approved",
    "reviewedBy": "admin-user-id",
    "reviewedAt": "2025-11-17T07:50:00.000Z",
    "createdAt": "2025-11-17T07:46:00.000Z",
    "updatedAt": "2025-11-17T07:50:00.000Z"
  }
}
```

---

## 🔸 Admin APIs

### 3. List All Applications
**Endpoint**: `GET /admin/coach-applications`

**Query Parameters**:
- `page` (optional, default: 1)
- `limit` (optional, default: 20)
- `status` (optional, enum: `pending` | `approved` | `rejected`)

**Example**:
```
GET /admin/coach-applications?status=pending&page=1&limit=10
```

**Response** (200):
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "items": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440001",
        "userId": "cadb7041-ecc5-4d71-b5df-7d18a6627e16",
        "realName": "Zhang Wei",
        "bio": "5 years fitness coaching experience",
        "status": "pending",
        "createdAt": "2025-11-17T07:46:00.000Z"
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 10
  }
}
```

---

### 4. Approve Application (⭐ CORE - Five-Step SOP)
**Endpoint**: `POST /admin/coach-applications/:id/approve`

**Request Body**:
```json
{
  "latitude": 39.9042,
  "longitude": 116.4074,
  "areaCode": "110101"
}
```

**Response** (200):
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "userId": "cadb7041-ecc5-4d71-b5df-7d18a6627e16",
    "realName": "Zhang Wei",
    "status": "approved",
    "reviewedBy": "admin-user-id",
    "reviewedAt": "2025-11-17T07:50:00.000Z"
  }
}
```

**⭐ Five-Step SOP (Backend Internal)**:
1. **PG Transaction Start**
2. Update `coach_applications.status` = `approved`
3. Create `coach_profiles` record
4. Update `users.role` = `COACH`
5. **PG Transaction Commit**
6. Call RongCloud SDK (`imService.getOrCreateToken()`)
7. Write to Elasticsearch `coaches` index

**Note**: Steps 6-7 are non-blocking. If they fail, the PG transaction is still committed.

---

### 5. Reject Application
**Endpoint**: `POST /admin/coach-applications/:id/reject`

**Request Body**:
```json
{
  "rejectReason": "Certifications are insufficient. Please provide valid fitness trainer certification."
}
```

**Response** (200):
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "status": "rejected",
    "rejectReason": "Certifications are insufficient",
    "reviewedBy": "admin-user-id",
    "reviewedAt": "2025-11-17T07:55:00.000Z"
  }
}
```

---

## 🔐 Role-Based Access Control

| Endpoint | Required Role |
|----------|---------------|
| POST /coach-applications | Any authenticated user (USER) |
| GET /coach-applications/my | Any authenticated user (USER) |
| GET /admin/coach-applications | **ADMIN** only |
| POST /admin/coach-applications/:id/approve | **ADMIN** only |
| POST /admin/coach-applications/:id/reject | **ADMIN** only |

---

## 🧪 Testing Guide

### Prerequisites
1. Backend running on `http://localhost:3000`
2. Elasticsearch running on `http://localhost:9200`
3. PostgreSQL database `workout_plan_dev` accessible
4. Valid JWT token from login

### Test Sequence

#### Step 1: User submits application
```bash
curl -X POST http://localhost:3000/api/v1/coach-applications \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "realName": "Test Coach",
    "bio": "Professional fitness trainer with 10 years experience",
    "certifications": ["https://example.com/cert.jpg"]
  }'
```

#### Step 2: User checks application status
```bash
curl http://localhost:3000/api/v1/coach-applications/my \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Step 3: Admin lists pending applications
```bash
curl "http://localhost:3000/api/v1/admin/coach-applications?status=pending" \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN"
```

#### Step 4: Admin approves application
```bash
curl -X POST http://localhost:3000/api/v1/admin/coach-applications/APPLICATION_ID/approve \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "latitude": 39.9042,
    "longitude": 116.4074,
    "areaCode": "110101"
  }'
```

#### Step 5: Verify coach appears in ES search
```bash
curl "http://localhost:3000/api/v1/search/coaches/nearby?lat=39.9042&lng=116.4074&radius=5" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## ⚙️ Technical Implementation Details

### Database Tables

#### coach_applications
```sql
CREATE TABLE coach_applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id),
  real_name VARCHAR(50) NOT NULL,
  bio TEXT NOT NULL,
  certifications JSONB,
  status coach_applications_status_enum NOT NULL DEFAULT 'pending',
  reject_reason TEXT,
  reviewed_by UUID,
  reviewed_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT now(),
  updated_at TIMESTAMP NOT NULL DEFAULT now()
);
```

#### coach_profiles
```sql
CREATE TABLE coach_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL,
  real_name VARCHAR(50) NOT NULL,
  bio TEXT NOT NULL,
  certifications JSONB,
  latitude NUMERIC(10,7),
  longitude NUMERIC(10,7),
  area_code VARCHAR(6),
  average_rating NUMERIC(3,2) DEFAULT 0,
  total_reviews INT DEFAULT 0,
  is_verified BOOLEAN DEFAULT FALSE,
  is_accepting_students BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT now(),
  updated_at TIMESTAMP NOT NULL DEFAULT now()
);
```

### Elasticsearch Document
```json
{
  "id": "user-uuid",
  "realName": "Zhang Wei",
  "real_name": "Zhang Wei",
  "bio": "5 years fitness coaching experience",
  "rating": 0,
  "reviewCount": 0,
  "review_count": 0,
  "areaCode": "110101",
  "area_code": "110101",
  "location": {
    "lat": 39.9042,
    "lon": 116.4074
  },
  "createdAt": "2025-11-17T07:50:00.000Z"
}
```

---

## 🚀 Integration with M3 (LBS) and M4 (IM)

### M3 LBS Integration
- Approved coaches are automatically indexed in Elasticsearch
- Location data (latitude/longitude) is stored for geo-distance queries
- Coaches appear in `GET /search/coaches/nearby` results

### M4 IM Integration
- Approved coaches are registered in RongCloud
- RongCloud token is created automatically
- Token can be retrieved via `GET /im/token`

---

## ✅ Checklist for Frontend Integration

- [ ] Can submit coach application
- [ ] Can view application status
- [ ] Admin can list pending applications
- [ ] Admin can approve application
- [ ] Admin can reject application
- [ ] Approved coach appears in LBS search
- [ ] Approved coach can get IM token
- [ ] User role changes to `COACH` after approval

---

## 📞 Support

**Backend Engineer**: 小后
**Delivery Time**: 2025-11-17 07:46 AM
**Status**: ✅ READY - All APIs tested and working

**Next Steps**:
1. ✅ M1 APIs ready for frontend integration
2. ⏳ M2 UGC Contract Review at 10:00 AM
3. ⏳ Delete S0.P17.2 ES seed data (after M2 review)
