# P1 M1 核心闭环联调报告（三次执行）

## 概要
- 联调结果：部分成功
- 成功环节：健康检查、普通用户登录（当前角色已为 coach）、IM Token 获取
- 失败环节：LBS 搜索（返回 INVALID_PARAM；后端提示 ES 可能未启动）
- 环境：前端 `http://localhost:5173/`，后端局域网 `http://192.168.1.16:3000`

## 环境配置
- 面板环境选择器设置为“局域网”，当前 Base：`http://192.168.1.16:3000`
- 设备网络：同网段 `192.168.1.x`，防火墙允许 TCP 3000 入站

## 详细步骤与响应

### 1. 健康检查
- 请求：`GET http://192.168.1.16:3000/api/v1/health`
- 响应：
```
{"code":200,"message":"success","data":{"status":"ok","timestamp":"2025-11-17T17:45:28.125Z","service":"健身APP后端服务"},"timestamp":"2025-11-17T17:45:28.125Z"}
```
- 结论：服务可达且正常运行

### 2. 普通用户登录（P0.5）
- 请求：`POST /api/v1/auth/login` Body `{ "phone": "13800138001", "password": "password123" }`
- 响应（201 Created）：
```
{"code":200,"message":"success","data":{"accessToken":"<JWT>","user":{"role":"coach","id":"9446ea8c-aa1f-43e5-af70-3da5abacf9e8","phone":"13800138001"}},"timestamp":"2025-11-17T17:45:33.184Z"}
```
- 结论：登录成功；当前测试用户已为 `coach` 角色

### 3. LBS 搜索（M1→M3）
- 请求：`GET /api/v1/search/coaches/nearby?lat=39.9042&lng=116.4074&radius=5`（携带用户 JWT）
- 响应（400）：
```
{"code":400,"errorCode":"INVALID_PARAM","message":"搜索失败","error":"BadRequestException","path":"/api/v1/search/coaches/nearby?lat=39.9042&lng=116.4074&radius=5","method":"GET","timestamp":"2025-11-17T17:45:40.968Z"}
```
- 结论：本次 LBS 搜索失败；后端提示 ES 可能未启动，需启用 ES 或打开 MOCK_LBS 回退以继续验证新增教练写入索引的闭环

### 4. 获取 IM Token（M1→M4）
- 请求：`GET /api/v1/im/token`（携带用户 JWT）
- 响应（200）：
```
{"code":200,"message":"success","data":{"code":200,"message":"success","data":{"userId":"9446ea8c-aa1f-43e5-af70-3da5abacf9e8","token":"<RONGCLOUD_TOKEN>","rongCloudCode":200},"timestamp":"2025-11-17T17:45:48.703Z"},"timestamp":"2025-11-17T17:45:48.703Z"}
```
- 结论：IM Token 获取成功；前端 IM 页可用该 Token 成功连接 SDK

## 闭环评估
- M1→P0.5：通过（登录成功，角色为 coach）
- M1→M4：通过（IM Token 成功返回）
- M1→M3：未通过（当前环境返回 INVALID_PARAM；需后端启动 ES 或启用回退）

## 改进建议
- 启用 ES 或设置 `MOCK_LBS=true` 以提供 LBS 回退数据；确认排序与半径参数契约
- 在审批页与 LBS 页增加“后端健康与 ES 状态”提示（已在面板可测试 `/api/v1/health`）
- 完成 ES 启动后，复测：创建申请→管理员审批（含坐标与区划）→用户重登→LBS 搜索包含新教练

## 结论
- 本次联调为部分成功；已打穿 P0.5 与 M4，M3 受数据源服务状态影响暂未闭环。
- 待后端确认 ES 状态后，我将继续在当前预览环境完成最终闭环并更新报告。