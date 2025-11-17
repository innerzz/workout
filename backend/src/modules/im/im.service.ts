import { Injectable, Logger, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RongCloudTokenDataDto } from './dto/im-token-response.dto';

// 融云 SDK 类型定义
interface RongCloudSDK {
  User: {
    register(user: { id: string; name: string; portrait: string }): Promise<any>;
    getToken(userId: string): Promise<any>;
  };
}

/**
 * IM 服务
 *
 * 职责:
 * - 融云用户注册 (User.register)
 * - 融云 Token 获取 (User.getToken)
 * - "Get or Create" 逻辑 (SOP 3.3)
 *
 * SOP 遵从:
 * - M1-M4-SOP.md § 3.3: getToken 接口必须实现"Get or Create"逻辑
 */
@Injectable()
export class ImService {
  private readonly logger = new Logger(ImService.name);
  private readonly rongSDK: RongCloudSDK;

  constructor(private configService: ConfigService) {
    const appKey = this.configService.get<string>('RONGCLOUD_APP_KEY');
    const appSecret = this.configService.get<string>('RONGCLOUD_APP_SECRET');

    if (!appKey || !appSecret) {
      throw new Error(
        '[IM Service] FATAL: RONGCLOUD_APP_KEY or RONGCLOUD_APP_SECRET not configured in .env',
      );
    }

    // 初始化融云 SDK
    const RongSDK = require('rongcloud-sdk');
    this.rongSDK = RongSDK({
      appkey: appKey,
      secret: appSecret,
    });

    this.logger.log(`[IM Service] RongCloud SDK initialized with AppKey: ${appKey.substring(0, 8)}***`);
  }

  /**
   * 获取融云 Token (实现 "Get or Create" 逻辑)
   *
   * 流程 (SOP 3.3):
   * 1. 调用融云 User.register() 接口
   * 2. 如果用户已存在,融云会返回已有 Token (幂等操作)
   * 3. 如果用户不存在,融云会注册新用户并返回新 Token
   *
   * 注意:
   * - 融云的 User.register() 是幂等操作,多次调用同一个 userId 会返回相同 token
   * - 没有单独的 getToken() 方法,统一使用 register()
   *
   * @param userId - 用户 UUID
   * @param userName - 用户名称
   * @param userPortrait - 用户头像 URL
   */
  async getOrCreateToken(
    userId: string,
    userName?: string,
    userPortrait?: string,
  ): Promise<RongCloudTokenDataDto> {
    try {
      this.logger.debug(`[getToken] Registering user to get token: ${userId}`);

      // 融云的 User.register() 是幂等操作
      // 如果用户已存在,返回已有 token; 如果不存在,创建并返回新 token
      const registerResult = await this.rongSDK.User.register({
        id: userId,
        name: userName || `User_${userId.substring(0, 8)}`,
        portrait: userPortrait || 'https://via.placeholder.com/150', // 融云要求 portrait 至少1字节,不能为空
      });

      if (registerResult.code !== 200) {
        throw new Error(
          `RongCloud register failed: code=${registerResult.code}, msg=${registerResult.msg || 'Unknown'}`,
        );
      }

      this.logger.log(`[getToken] SUCCESS - Token obtained for userId: ${userId}`);

      return {
        userId,
        token: registerResult.token,
        rongCloudCode: registerResult.code,
      };
    } catch (error) {
      this.logger.error(
        `[getToken] FAILED for userId: ${userId}`,
        error.stack,
      );

      throw new InternalServerErrorException({
        errorCode: 'IM_TOKEN_FAILED',
        message: '获取融云 Token 失败',
        detail: error.message,
      });
    }
  }

  /**
   * 健康检查:验证融云 SDK 是否正常工作
   */
  async healthCheck(): Promise<boolean> {
    try {
      // 使用一个测试用户 ID 进行健康检查
      const testUserId = 'health_check_user';
      await this.rongSDK.User.register({
        id: testUserId,
        name: 'Health Check',
        portrait: '',
      });
      return true;
    } catch (error) {
      this.logger.error('[Health Check] RongCloud SDK is not responding', error.stack);
      return false;
    }
  }
}
