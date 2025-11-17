import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';

/**
 * Request ID 中间件
 * 为每个请求生成唯一的ID,用于日志追踪和错误排查
 */
@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  private readonly logger = new Logger(RequestIdMiddleware.name);

  use(req: Request, res: Response, next: NextFunction) {
    // 从请求头获取Request ID,如果不存在则生成新的
    const requestId = (req.headers['x-request-id'] as string) || randomUUID();

    // 将 requestId 挂载到 request 对象上
    (req as any).requestId = requestId;

    // 设置响应头
    res.setHeader('X-Request-Id', requestId);

    // 记录请求日志
    this.logger.log(`[${requestId}] ${req.method} ${req.url}`);

    next();
  }
}
