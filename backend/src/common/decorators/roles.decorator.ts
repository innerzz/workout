import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../modules/user/entities/user.entity';

export const ROLES_KEY = 'roles';

/**
 * 角色权限装饰器
 * 用于标记接口需要的角色权限
 *
 * @example
 * ```typescript
 * @Post()
 * @Roles(UserRole.ADMIN, UserRole.COACH)
 * @UseGuards(JwtAuthGuard, RolesGuard)
 * createCourse() {
 *   // 只有管理员和教练可以访问
 * }
 * ```
 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
