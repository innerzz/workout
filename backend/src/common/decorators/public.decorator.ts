import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * 公开接口装饰器
 * 标记不需要JWT认证的接口
 *
 * @example
 * ```typescript
 * @Get('list')
 * @Public()
 * getPublicList() {
 *   // 不需要登录即可访问
 * }
 * ```
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
