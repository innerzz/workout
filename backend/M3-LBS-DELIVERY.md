# M3 LBS 搜索接口交付文档

## 接口信息

### 端点
```
GET /api/v1/search/coaches/nearby
```

### 认证
需要 JWT Bearer Token（与现有登录接口一致）

### 请求参数

| 参数 | 类型 | 必填 | 默认值 | 说明 | 示例 |
|------|------|------|--------|------|------|
| lat | number | ✅ | - | 用户当前纬度 (-90 ~ 90) | 39.9042 |
| lng | number | ✅ | - | 用户当前经度 (-180 ~ 180) | 116.4074 |
| radius | number | ❌ | 5 | 搜索半径(公里, 0.1 ~ 50) | 5 |
| page | number | ❌ | 1 | 页码(从1开始) | 1 |
| limit | number | ❌ | 20 | 每页数量(1 ~ 50) | 20 |
| sort | string | ❌ | distance:asc | 排序方式 | distance:asc |

**sort 可选值:**
- `distance:asc`: 距离升序（最近的优先）
- `distance:desc`: 距离降序（最远的优先）
- `rating:desc`: 评分降序（评分最高的优先）

### 响应示例

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "items": [
      {
        "id": "770e8400-e29b-41d4-a716-446655440002",
        "realName": "Zhang Wei",
        "bio": "5 years experience",
        "rating": 4.8,
        "reviewCount": 128,
        "distance": 0,
        "areaCode": "110101"
      },
      {
        "id": "880e8400-e29b-41d4-a716-446655440003",
        "realName": "Li Na",
        "bio": "Yoga instructor",
        "rating": 4.9,
        "reviewCount": 256,
        "distance": 1.3,
        "areaCode": "110105"
      }
    ],
    "total": 2,
    "page": 1,
    "limit": 20
  },
  "timestamp": "2025-11-16T18:32:39.847Z"
}
```

### 字段说明

**CoachNearbySummaryDto:**
- `id`: 教练UUID
- `realName`: 真实姓名
- `bio`: 个人简介
- `rating`: 评分(0.0 ~ 5.0)
- `reviewCount`: 评价数量
- `distance`: 距离用户的距离(公里, 保留1位小数)
- `areaCode`: 行政区划代码

## 测试用例

### 用例1: 默认搜索（5km内，距离升序）
```bash
curl -X GET "http://localhost:3000/api/v1/search/coaches/nearby?lat=39.9042&lng=116.4074&radius=5" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**预期结果:** 返回3个教练，按距离升序排列

### 用例2: 按评分降序
```bash
curl -X GET "http://localhost:3000/api/v1/search/coaches/nearby?lat=39.9042&lng=116.4074&radius=5&sort=rating:desc" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**预期结果:** Li Na(4.9) → Zhang Wei(4.8) → Wang Fang(4.7)

### 用例3: 小半径过滤
```bash
curl -X GET "http://localhost:3000/api/v1/search/coaches/nearby?lat=39.9042&lng=116.4074&radius=1" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**预期结果:** 只返回 Zhang Wei (距离0km)

### 用例4: 分页
```bash
curl -X GET "http://localhost:3000/api/v1/search/coaches/nearby?lat=39.9042&lng=116.4074&radius=5&page=2&limit=2" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**预期结果:** 返回第3条记录（Wang Fang）

## Swagger 文档

接口已集成到 Swagger UI:
```
http://localhost:3000/api
```

在 "M3 - LBS搜索" 分组下可以找到完整的接口文档和在线测试。

## 数据说明

### ✅ 当前阶段 (S0.P20.4 - M1上线后 - 2025-11-17)
- **数据来源**: PostgreSQL (coach_profiles) + Elasticsearch 双写
- **数据触发**: POST /api/v1/admin/coach-applications/:id/approve (管理员审核通过后自动写入ES)
- **数据清理**: ✅ S0.P17.2 的测试数据已于 2025-11-17 删除

**重要说明:**
- ✅ S0.P17.2 的 3 条 Seed 测试数据 (coach1, coach2, coach3) 已清理
- ✅ `seed-coaches.json` 文件已删除
- ✅ ES coaches 索引现在只接受来自 M1 Five-Step SOP 的真实数据
- ✅ M1 Five-Step SOP 已上线 (详见 [M1-COACH-DELIVERY.md](M1-COACH-DELIVERY.md))

### 历史阶段 (S0.P17.2 - Sprint 2) - 已废弃
- **数据来源**: ~~Elasticsearch (手动 Seed 的测试数据)~~
- **数据量**: ~~3条教练记录~~
- **坐标范围**: ~~北京市区（天安门附近）~~

**测试数据详情 (已删除):**
1. ~~Zhang Wei - 39.9042, 116.4074 (天安门坐标)~~
2. ~~Li Na - 39.9100, 116.4200 (距天安门约1.3km)~~
3. ~~Wang Fang - 39.8950, 116.3900 (距天安门约1.8km)~~

## 技术实现

- **搜索引擎**: Elasticsearch 7.17.0
- **查询类型**: geo_distance query
- **距离计算**: ES script_fields (arcDistance)
- **索引名称**: coaches
- **字段映射**: location (geo_point 类型)

## 已知限制

1. **数据一致性**: 当前数据为静态 Seed，不会实时更新
2. **数据范围**: 仅北京天安门附近的3条测试记录
3. **英文数据**: 为避免编码问题，当前使用英文姓名和简介

## 交付状态

✅ **已完成:**
- SearchModule 模块创建
- SearchService 核心逻辑
- SearchController 路由和参数验证
- Elasticsearch 索引创建
- 测试数据 Seed
- 所有功能测试通过
- Swagger 文档集成

🔄 **待M1上线:**
- 真实教练数据（来自PG数据库）
- 双写逻辑（PG事务 + ES同步）
- 中文教练信息

## 联系方式

如有问题，请联系后端开发（小后）。

---
**生成时间**: 2025-11-16
**版本**: S0.P17.2 (Sprint 2 交付)
**优先级**: S0 (最高优先级 - @前总阻塞点已解除)
