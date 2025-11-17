import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ImController } from './im.controller';
import { ImService } from './im.service';

/**
 * IM 模块
 *
 * 职责:
 * - M4 (IM) 融云集成
 * - 提供 Token 获取接口 (前端 S0 阻塞点)
 *
 * 依赖:
 * - ConfigModule: 读取 RONGCLOUD_APP_KEY, RONGCLOUD_APP_SECRET
 * - rongcloud-sdk: 融云官方 Node.js SDK
 */
@Module({
  imports: [ConfigModule],
  controllers: [ImController],
  providers: [ImService],
  exports: [ImService], // 导出 ImService 供其他模块使用 (如 M1 审批流程)
})
export class ImModule {}
