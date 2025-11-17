/**
 * 错误码常量
 * 机器可读的错误标识符
 */
export const ErrorCode = {
  // 通用错误 (1000-1999)
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  INVALID_PARAM: 'INVALID_PARAM',
  VALIDATION_FAILED: 'VALIDATION_FAILED',

  // 认证相关 (2000-2999)
  UNAUTHORIZED: 'UNAUTHORIZED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  INVALID_TOKEN: 'INVALID_TOKEN',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  REFRESH_TOKEN_INVALID: 'REFRESH_TOKEN_INVALID',
  REFRESH_TOKEN_EXPIRED: 'REFRESH_TOKEN_EXPIRED',

  // 权限相关 (3000-3999)
  FORBIDDEN: 'FORBIDDEN',
  INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS',

  // 用户相关 (4000-4999)
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  PHONE_ALREADY_EXISTS: 'PHONE_ALREADY_EXISTS',
  EMAIL_ALREADY_EXISTS: 'EMAIL_ALREADY_EXISTS',
  USER_ALREADY_EXISTS: 'USER_ALREADY_EXISTS',
  USER_BANNED: 'USER_BANNED',
  USER_INACTIVE: 'USER_INACTIVE',

  // 课程相关 (5000-5999)
  COURSE_NOT_FOUND: 'COURSE_NOT_FOUND',
  COURSE_FULL: 'COURSE_FULL',
  COURSE_NOT_PUBLISHED: 'COURSE_NOT_PUBLISHED',
  COURSE_ALREADY_ENROLLED: 'COURSE_ALREADY_ENROLLED',

  // 订单相关 (6000-6999)
  ORDER_NOT_FOUND: 'ORDER_NOT_FOUND',
  ORDER_ALREADY_PAID: 'ORDER_ALREADY_PAID',
  ORDER_ALREADY_CANCELLED: 'ORDER_ALREADY_CANCELLED',
  ORDER_EXPIRED: 'ORDER_EXPIRED',
  PAYMENT_FAILED: 'PAYMENT_FAILED',

  // 教练相关 (7000-7999)
  COACH_NOT_FOUND: 'COACH_NOT_FOUND',
  NOT_A_COACH: 'NOT_A_COACH',

  // 资源相关 (8000-8999)
  RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
  RESOURCE_CONFLICT: 'RESOURCE_CONFLICT',
  RESOURCE_LOCKED: 'RESOURCE_LOCKED',

  // 验证码相关 (9000-9999)
  VERIFICATION_CODE_INVALID: 'VERIFICATION_CODE_INVALID',
  VERIFICATION_CODE_EXPIRED: 'VERIFICATION_CODE_EXPIRED',
  VERIFICATION_CODE_SEND_FAILED: 'VERIFICATION_CODE_SEND_FAILED',
} as const;

export type ErrorCodeType = typeof ErrorCode[keyof typeof ErrorCode];

/**
 * 根据异常类型获取错误码
 */
export function getErrorCode(exception: any): string {
  // 如果异常已经携带errorCode,直接使用
  if (exception.errorCode) {
    return exception.errorCode;
  }

  // 根据异常名称映射错误码
  const exceptionName = exception.name || exception.constructor?.name;

  switch (exceptionName) {
    case 'NotFoundException':
      return ErrorCode.RESOURCE_NOT_FOUND;
    case 'ConflictException':
      return ErrorCode.RESOURCE_CONFLICT;
    case 'UnauthorizedException':
      return ErrorCode.UNAUTHORIZED;
    case 'ForbiddenException':
      return ErrorCode.FORBIDDEN;
    case 'BadRequestException':
      return ErrorCode.INVALID_PARAM;
    default:
      return ErrorCode.UNKNOWN_ERROR;
  }
}

/**
 * 自定义业务异常,携带errorCode
 */
export class BusinessException extends Error {
  constructor(
    public readonly errorCode: string,
    public readonly message: string,
    public readonly httpStatus: number = 400,
  ) {
    super(message);
    this.name = 'BusinessException';
  }
}
