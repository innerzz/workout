V1.0 后端核心实现 SOP (标准作业程序)

TO: 小后 (后端工程师)
FROM: 后端总工程师
DATE: 2025-11-16
SUBJECT: V1.0 新地基 (M1-M4) 核心实现 SOP

1. 核心背景与架构

我们的 V1.0 作战地图已更新。PRD (健身PRD.docx) 明确指出我们是“LBS 社交平台”，“交易” (M5) 只是最终变现。

我们原定的 P1 (Booking) 计划已作废。

我们现在的任务是构建新地基 (M1, M3, M4) 和流量层 (M2)。

V1.0 核心技术栈

模块

核心技术

目的

M1 (角色)

NestJS (RBAC) + IM SDK API

教练认证与IM账户同步

M2 (UGC)

阿里云 OSS + 媒体处理 (MPS)

视频/图文存储与转码

M3 (LBS)

Elasticsearch (ES)

附近的人/帖/课 (Geo-query)

M4 (IM)

腾讯IM/融云 SDK + Webhook

防跳单、1v1聊天、群聊

基础

PostgreSQL (PG)

存储唯一真相 (Users, Posts, Coaches)

基础

Redis

缓存、分布式锁、关键词库

核心架构原则

PG 存储真相： 所有业务数据（用户、帖子、教练档案、订单）必须首先写入 PostgreSQL。PG 是我们数据一致性的唯一保证。

ES 驱动搜索： 所有“搜索”和“Feed流”请求（如“附近的人”、“附近的帖”）必须只查询 Elasticsearch。

IM SDK 驱动聊天： 所有聊天消息和关系链（关注）必须交给第三方 IM SDK 处理。

2. 阶段 0：新地基攻坚 (Week 1-2)

任务一：M3 (LBS) - Elasticsearch 实现 SOP

目标： 将“位置数据”写入 ES，并提供 LBS 搜索 API。

SOP 1.1：数据库 (PG) - 存储真相

文件: src/modules/coach/entities/coach-profile.entity.ts

文件: src/modules/post/entities/post.entity.ts (M2 阶段创建)

行动: 必须为这两个 Entity 添加 latitude: number 和 longitude: number 字段。

SOP 1.2：DTOs - 收集数据

文件: src/modules/coach/dto/create-coach-application.dto.ts (M1 阶段创建)

文件: src/modules/post/dto/create-post.dto.ts (M2 阶段创建)

行动: DTO 中必须包含 location: { lat: number, lon: number } 字段，以便前端在“申请教练”或“发帖”时提交经纬度。

SOP 1.3：ES 集成 (NestJS)

行动:

在 AppModule 中集成 @nestjs/elasticsearch 模块。

定义 coaches 和 posts 两个索引的 Schema。

[关键] 索引 schema 必须包含 geo_point 字段：location: { "type": "geo_point" }。

SOP 1.4：V1.0 数据同步 (应用层双写)

这是 V1.0 的核心 SOP。 我们（后端）在写入 PG 成功后，立即同步写入 ES。

文件: src/modules/coach/coach.service.ts

逻辑 (M1 approve 接口中):

// 1. 先写入 PG (真相)
const newProfile = await this.pgRepo.save(coachProfile);

// 2. 再写入 ES (搜索)
try {
  await this.esService.index({
    index: 'coaches',
    id: newProfile.id,
    document: {
      ...newProfile,
      location: { lat: newProfile.latitude, lon: newProfile.longitude }
    }
  });
} catch (e) {
  // S0 级告警: ES 写入失败，数据不一致！
  this.logger.error(`ES Sync Failed for Coach: ${newProfile.id}`, e);
}


文件: src/modules/post/post.service.ts (M2 阶段)

逻辑 (createPost 接口中): (同上) 必须先写 PG，再写 ES。

SOP 1.5：API 实现 (只读 ES)

行动: 创建 SearchController 或 FeedController。

接口: GET /api/v1/search/coaches/nearby (M3)

接口: GET /api/v1/feed/nearby (M2)

[强制] 这两个接口的 Service 实现必须只查询 Elasticsearch，使用 geo_distance query。

任务二：M4 (IM) - “防跳单”实现 SOP

目标： 实现 PRD 核心要求——拦截“微信”、“手机号”等私下交易词汇。

SOP 2.1：后端 Webhook (SOP 核心)

行动: 创建 src/modules/im-hook/im-hook.controller.ts。

接口: POST /api/v1/hooks/im/before-send

[关键] 这个接口不需要 JwtAuthGuard。它必须是公开的，供 IM 厂商的服务器调用。

SOP 2.2：关键词库

行动: 创建 KeywordService。

逻辑: loadKeywords(): 从 Redis (可热更新) 或 config (V1.0 简化) 加载关键词库（例如：["微信", "v信", "V X", "手机号", "转账"]）。

SOP 2.3：“防跳单”逻辑实现

文件: im-hook.controller.ts

逻辑 (@Post('before-send')):

@Post('before-send')
async handleBeforeSend(@Body() imPayload: any) {
  const text = imPayload.text; // (需根据 IM 厂商的文档调整字段)

  if (this.keywordService.isBlocked(text)) {
    // 1. 拦截 (PRD 需求)
    this.logger.warn(`BLOCKED keyword from ${imPayload.from}: ${text}`);

    // 2. 返回拦截/替换指令 (格式必须 100% 匹配 IM 厂商文档)
    // 示例 (腾讯 IM):
    // return { "ActionStatus": "OK", "MsgBody": [{ "MsgContent": { "Text": "【消息已拦截，请遵守平台规范】" }}] };
    // 示例 (融云):
    // return { "action": "block" };
  }

  // 3. 放行 (必须返回成功)
  // 示例 (腾讯 IM):
  // return { "ActionStatus": "OK" }; 
  // 示例 (融云):
  // return { "action": "allow" };
}


SOP 2.4：IM 后台配置 (运维任务)

提醒： 我们必须登录 IM 厂商（腾讯/融云）的控制台，在“回调配置”中，填入我们后端的 POST https://api.workout.com/api/v1/hooks/im/before-send 地址，并开启“消息发送前回调”。

任务三：M1 (角色) - 认证流程 SOP

目标： 实现 PRD 的“人工审核”流程，并与 IM 系统打通。

SOP 3.1：Entity (PG)

User (P0.5 已有): role: UserRole (USER, COACH, ADMIN)

CoachApplication (新): userId, realName, certUrls: string[], status: 'pending' | 'approved' | 'rejected'

CoachProfile (P0.5 已有): userId, bio, areaCode, latitude, longitude

SOP 3.2：API 契约 (新)

POST /api/v1/coach-applications (用户提交申请)

GET /api/v1/admin/coach-applications?status=pending (后台拉取待审核)

POST /api/v1/admin/coach-applications/{id}/approve (后台批准)

SOP 3.3：核心逻辑 (批准申请)

文件: src/modules/admin/admin.service.ts

逻辑 (approveApplication 接口中):

@Transactional() // 确保这是 PG 事务
async approveApplication(appId: string) {
  const app = await this.appRepo.findOne(appId);

  // 1. 更新申请状态
  app.status = 'approved';
  await this.appRepo.save(app);

  // 2. 创建教练档案 (M3 LBS)
  const profile = await this.profileRepo.create({
    userId: app.userId,
    areaCode: app.areaCode,
    latitude: app.latitude,
    longitude: app.longitude,
    // ...
  });
  await this.profileRepo.save(profile);

  // 3. 更新用户角色 (P0.5)
  await this.userRepo.update(app.userId, { role: UserRole.COACH });

  // 4. [关键 M4] 同步 IM SDK
  try {
    await this.imSdkService.registerUser(app.userId, { nickname: '...', role: 'coach' });
  } catch (e) {
    // S0 级告警: IM 注册失败
    this.logger.error(`IM Sync Failed for Coach: ${app.userId}`, e);
  }

  // 5. [关键 M3] 同步 ES
  // (调用 SOP 1.4 的双写逻辑)
  await this.esSyncService.syncCoachProfile(profile);

  return profile;
}


3. 阶段 1：流量层 (M2 - UGC)

任务四：M2 (UGC) - 视频/图文 SOP

目标： 实现支持 LBS 的图文/视频发布流程。

SOP 4.1：前端 STS 直传 (核心SOP)

[强制] 客户端（APP）严禁将视频/图片文件体 POST 到我们的 NestJS 后端。

流程:

[前端] 调用 GET /api/v1/media/sts?type=video。

[后端] MediaService 调用阿里云/腾讯云 API，生成一个临时的（如 15 分钟有效）、有权限的上传凭证 (STS Token)。

[后端] 返回 STS 凭证给前端。

[前端] 使用此凭证，自己调用 OSS SDK，将文件直接上传到 OSS (例如 oss://bucket/uploads/...)。

[OSS] 返回给前端一个永久 URL (例如 https://oss.com/uploads/...)。

SOP 4.2：视频转码 (PRD 需求)

[关键] 这是异步流程，不由 NestJS 阻塞执行。

SOP (云厂商配置):

登录阿里云/腾讯云控制台。

配置媒体处理 (MPS) / 媒体工作流。

设置一个触发器：当 oss://bucket/uploads/ 目录有 *.mp4 写入时，自动触发“转码”任务（例如：转为 HLS 480p）。

转码结果自动存入 oss://bucket/processed/。

SOP 4.3：后端发帖 (M2 + M3)

接口: POST /api/v1/posts

DTO: CreatePostDto

{
  text: string,
  media: Array<{ type: 'image' | 'video', url: string }>, // [关键] 前端只传 URL
  location: { lat: number, lon: number } // [关键 M3]
}


Service 逻辑 (createPost):

await this.pgRepo.save(post) (写入 PG)。

await this.esService.index(...) (执行 SOP 1.4，写入 ES)。