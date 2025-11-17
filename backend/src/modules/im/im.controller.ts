import {
  Controller,
  Get,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ImService } from './im.service';
import { ImTokenResponseDto } from './dto/im-token-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

/**
 * IM 控制器
 *
 * 遵循契约:
 * - openapi-p1-foundation-v3.yaml
 * - M4 (IM) 模块
 *
 * 端点:
 * - GET /api/v1/im/token - 获取融云 Token (前端 S0 阻塞点)
 */
@ApiTags('M4 - IM')
@Controller('im')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ImController {
  constructor(private readonly imService: ImService) {}

  /**
   * GET /api/v1/im/token
   *
   * 获取融云 Token (用于初始化 RongIMLib)
   *
   * 契约遵从:
   * - openapi-p1-foundation-v3.yaml L:380-420
   * - P0.5 SuccessResponse 格式
   *
   * 业务逻辑:
   * - "Get or Create" (如果用户不存在融云,自动注册)
   * - 返回 userId, token, rongCloudCode
   */
  @Get('token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '获取融云 Token',
    description: `
## 用途
前端在初始化聊天功能时,必须先调用此接口获取融云 Token。

## 使用场景
\`\`\`typescript
// 前端示例代码:
const { data } = await fetch('/api/v1/im/token', {
  headers: { Authorization: 'Bearer <accessToken>' }
}).then(r => r.json());

// 初始化融云 SDK
RongIMLib.init({ appkey: '8w7jv4v8v8w7jv' });
RongIMLib.connect(data.token);
\`\`\`

## 逻辑
- 如果用户已在融云注册,返回已有 Token
- 如果用户未注册,自动注册并返回新 Token (Get or Create)
    `,
  })
  @ApiResponse({
    status: 200,
    description: '成功获取融云 Token',
    type: ImTokenResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: '未授权 (accessToken 无效或过期)',
  })
  @ApiResponse({
    status: 500,
    description: '融云服务异常',
  })
  async getToken(@CurrentUser() user: any): Promise<ImTokenResponseDto> {
    const tokenData = await this.imService.getOrCreateToken(
      user.id,
      user.nickname || user.username,
      user.avatar,
    );

    return {
      code: 200,
      message: 'success',
      data: tokenData,
      timestamp: new Date().toISOString(),
    };
  }
}
