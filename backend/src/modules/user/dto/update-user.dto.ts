import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';
import { IsEnum, IsOptional } from 'class-validator';
import { UserStatus } from '../entities/user.entity';

/**
 * 更新用户DTO
 * 继承CreateUserDto的所有字段,但全部设为可选
 * 移除phone字段(手机号不允许修改)
 */
export class UpdateUserDto extends PartialType(
  OmitType(CreateUserDto, ['phone'] as const),
) {
  @IsOptional()
  @IsEnum(UserStatus, { message: '状态值无效' })
  status?: UserStatus;
}
