 M2 UGC 契约技术审查报告
✅ 优点确认
扁平化 DTO 设计合格 ✅
FeedCard (L727-748) 是扁平化结构，避免了 N+1 查询
所有必要字段都在单层对象中：authorName, authorAvatar, coverUrl, likeCount, isLiked, distance
符合 V1_Backend_SOP 要求
分页设计合理 ✅
所有 Feed 接口都支持 page, limit 参数 (L352-364, L391-403, L424-436)
响应包含 total, hasMore 字段 (L759-761)
⚠️ 核心性能挑战
🚨 挑战 1: /feed/nearby 的 ES 查询性能风险 (L325-383)
问题描述：
sort: distance:asc,createdAt:desc  # 多字段排序
性能风险分析：
ES 复杂查询组合：
geo_distance query (lat/lng/radius)
+ script_fields (distance calculation)
+ multi-field sort (distance:asc, createdAt:desc)
+ pagination (from/size)
潜在性能问题：
距离计算开销：每条记录都需要实时计算 _geo_distance
二次排序：先按距离排序，再按时间排序（可能需要全量扫描）
分页深度问题：from + size 超过 10000 时性能急剧下降
建议解决方案：
# 方案 A (推荐): 限制排序字段为单一维度
sort: distance:asc  # 只按距离排序，时间作为次要因素

# 方案 B: 使用 search_after 替代 from/size 分页
# 方案 C: 预计算距离并存储在 ES 文档中 (需要用户位置变更时重新索引)
V1_Backend_SOP (SOP 1.5) 违规：
✅ geo_distance 查询本身可实现
⚠️ 多字段排序 + 深度分页可能触发 ES 性能瓶颈
⚠️ 建议增加 radius 上限限制（当前 default: 5，但无 maximum 限制）
推荐修改：
- name: radius
  in: query
  required: false
  schema:
    type: number
    format: float
    default: 5
    minimum: 0.1
    maximum: 50  # 建议增加上限，避免全城扫描
🚨 挑战 2: FeedCard.distance 字段可能导致 N+1 查询 (L745-747)
问题描述：
FeedCard:
  properties:
    distance:  # 这个字段如何计算？
      type: number
      format: float
挑战问题：
/feed/following 和 /feed/trending 也返回 distance 字段吗？
如果是，这两个接口的请求参数中没有 lat/lng (L384-449)
如果 distance 需要从 PG 关联查询用户位置 → 可能触发 N+1 查询
建议：
方案 A (推荐)： distance 字段设为 nullable，只在 /feed/nearby 返回，其他接口返回 null
方案 B： 在 /feed/following 和 /feed/trending 的请求参数中也增加可选的 lat/lng
推荐修改：
FeedCard:
  properties:
    distance:
      type: number
      format: float
      nullable: true  # 建议增加 nullable，避免其他接口被迫计算距离
      description: "Distance in km, only available in /feed/nearby"
🚨 挑战 3: Post 对象包含嵌套关系，可能触发 N+1 (L695-726)
问题描述：
Post:
  properties:
    author:
      $ref: '#/components/schemas/AuthorSummary'  # 嵌套对象
    media:
      type: array
      items:
        $ref: '#/components/schemas/MediaAttachment'  # 嵌套数组
挑战问题：
GET /posts/{id} 返回 Post 对象时：
author 字段需要 JOIN users 表
media 数组需要 JOIN media_attachments 表
如果没有使用 relations: ['author', 'media']，会触发 N+1 查询
建议：
在 DTO 层明确说明 Post 应该通过 QueryBuilder 或 relations 预加载所有关联数据
或者在契约中明确 Post 是"详情对象"，FeedCard 是"列表对象"（已扁平化）
推荐在实现时使用：
// 正确实现（避免 N+1）
const post = await this.postRepository.findOne({
  where: { id },
  relations: ['author', 'media'],
});

// 或使用 QueryBuilder 扁平化
const post = await this.postRepository
  .createQueryBuilder('post')
  .leftJoinAndSelect('post.author', 'author')
  .leftJoinAndSelect('post.media', 'media')
  .where('post.id = :id', { id })
  .getOne();
⚠️ 挑战 4: /feed/trending 的 score 字段如何计算？ (L417-449)
问题描述：
sort: score:desc,createdAt:desc
挑战问题：
score 字段在 FeedCard schema 中未定义 (L727-748)
如果 score 是实时计算的 (e.g., likesCount * 0.5 + commentsCount * 0.3 + ...)
每次查询都需要计算，可能影响性能
建议：
方案 A： 在 PG 中增加 trending_score 字段，通过定时任务 (Cron) 更新
方案 B： 在 ES 中预计算 score 字段并存储
方案 C： 如果实时计算，需要在 FeedCard schema 中明确 score 字段
推荐修改：
FeedCard:
  properties:
    score:  # 建议增加此字段
      type: number
      format: float
      nullable: true
      description: "Trending score, only available in /feed/trending"
🔐 安全性挑战
⚠️ 挑战 5: 文件上传签名缺少文件大小限制 (L498-523)
问题描述：
FilesSignRequest:
  properties:
    size:
      type: integer
      format: int64  # 无 maximum 限制
安全风险：
用户可以请求任意大小的上传签名（例如 10GB 视频）
可能导致 OSS 存储成本爆炸或 DOS 攻击
推荐修改：
size:
  type: integer
  format: int64
  maximum: 524288000  # 500MB (image: 10MB, video: 500MB)
  description: "File size in bytes. Max 10MB for images, 500MB for videos"
⚠️ 挑战 6: 举报接口缺少 reason 字段验证 (L292-324)
问题描述：
ReportCreateDto:  # Schema 未定义
契约缺失：
ReportCreateDto schema 在 components 中未定义 (L456-761)
无法确认举报原因 (reason) 是否有枚举限制
推荐补充：
ReportCreateDto:
  type: object
  required:
    - reason
  properties:
    reason:
      type: string
      enum: [spam, abuse, inappropriate, copyright, other]
    details:
      type: string
      maxLength: 500
📋 M2 契约审查结论
审查项	状态	问题描述	风险等级
N+1 查询 - FeedCard	✅	扁平化设计合格	无
N+1 查询 - Post 详情	⚠️	嵌套对象需要预加载	中
ES 性能 - /feed/nearby	🚨	多字段排序 + 深度分页风险	高
ES 性能 - distance 计算	⚠️	following/trending 如何返回 distance？	中
ES 性能 - trending score	⚠️	score 字段未定义，计算方式不明	中
安全性 - 文件大小限制	⚠️	缺少 maximum 限制	中
契约完整性 - ReportCreateDto	⚠️	Schema 缺失	低
🎯 评审建议
阻塞性问题 (必须修复)：
✅ 增加 radius 上限限制 → 避免 ES 全城扫描
✅ 明确 distance 字段在非 nearby 接口的行为 → 避免 N+1 或性能问题
✅ 定义 ReportCreateDto schema → 契约完整性
建议性优化 (强烈推荐)：
/feed/nearby 的排序策略优化（单字段排序或 search_after 分页）
/feed/trending 的 score 字段定义和预计算方案
文件上传大小限制（防止 DOS 和成本爆炸）