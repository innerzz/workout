import {
  IsString,
  IsEmail,
  IsEnum,
  IsOptional,
  IsDateString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { UserGender } from '../entities/user.entity';

/**
 * 用户更新自己的资料DTO
 * 严格隔离敏感字段:不允许修改 role, status, phone 等
 */
export class UpdateMyProfileDto {
  @ApiPropertyOptional({
    description: '邮箱',
    example: 'user@example.com',
  })
  @IsOptional()
  @IsEmail({}, { message: '邮箱格式不正确' })
  email?: string;

  @ApiPropertyOptional({
    description: '昵称',
    example: '健身达人',
    maxLength: 50,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50, { message: '昵称最多50个字符' })
  nickname?: string;

  @ApiPropertyOptional({
    description: '真实姓名',
    example: '张三',
    maxLength: 50,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50, { message: '真实姓名最多50个字符' })
  realName?: string;

  @ApiPropertyOptional({
    description: '性别',
    enum: UserGender,
    example: UserGender.MALE,
  })
  @IsOptional()
  @IsEnum(UserGender, { message: '性别值无效' })
  gender?: UserGender;

  @ApiPropertyOptional({
    description: '生日(YYYY-MM-DD)',
    example: '1990-01-01',
  })
  @IsOptional()
  @IsDateString({}, { message: '生日格式不正确' })
  birthday?: string;

  @ApiPropertyOptional({
    description: '头像URL',
    example: 'https://example.com/avatar.jpg',
  })
  @IsOptional()
  @IsString()
  avatar?: string;

  @ApiPropertyOptional({
    description: '行政区划代码(GB/T 2260标准),如: 110100(北京市市辖区)',
    example: '110100',
  })
  @IsOptional()
  @IsString()
  @MinLength(6, { message: '区域代码至少6位' })
  @MaxLength(6, { message: '区域代码最多6位' })
  areaCode?: string;
}
