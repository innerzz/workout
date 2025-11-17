import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { getErrorCode } from '../constants/error-codes';

/**
 * 全局HTTP异常过滤器
 * 统一处理所有HTTP异常,返回标准格式的错误响应
 */
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    // 提取错误信息
    const message =
      typeof exceptionResponse === 'string'
        ? exceptionResponse
        : (exceptionResponse as any).message || '请求失败';

    // 获取机器可读的错误码
    const errorCode = getErrorCode(exception);

    // 获取 Request ID (如果存在)
    const requestId = (request as any).requestId;

    // 构建错误响应对象
    const errorResponse = {
      code: status,
      errorCode,
      message: Array.isArray(message) ? message[0] : message,
      error: exception.name,
      path: request.url,
      method: request.method,
      timestamp: new Date().toISOString(),
      ...(requestId && { requestId }),
    };

    // 记录错误日志
    this.logger.error(
      `[${requestId || 'NO_ID'}] ${request.method} ${request.url} - ${errorCode}`,
      JSON.stringify(errorResponse),
    );

    // 返回错误响应
    response.status(status).json(errorResponse);
  }
}

/**
 * 全局异常过滤器(捕获所有未处理的异常)
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const message =
      exception instanceof HttpException
        ? exception.message
        : '服务器内部错误';

    // 获取机器可读的错误码
    const errorCode = exception instanceof HttpException
      ? getErrorCode(exception)
      : 'INTERNAL_SERVER_ERROR';

    // 获取 Request ID (如果存在)
    const requestId = (request as any).requestId;

    const errorResponse = {
      code: status,
      errorCode,
      message,
      error: exception instanceof Error ? exception.name : 'InternalServerError',
      path: request.url,
      method: request.method,
      timestamp: new Date().toISOString(),
      ...(requestId && { requestId }),
    };

    // 记录详细错误信息
    this.logger.error(
      `[${requestId || 'NO_ID'}] ${request.method} ${request.url} - ${errorCode}`,
      exception instanceof Error ? exception.stack : exception,
    );

    response.status(status).json(errorResponse);
  }
}
