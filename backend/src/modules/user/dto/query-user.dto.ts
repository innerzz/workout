import {
  IsOptional,
  IsEnum,
  IsString,
  IsBoolean,
  IsArray,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { UserRole, UserStatus, UserGender } from '../entities/user.entity';

/**
 * 查询用户列表DTO
 * 支持多条件筛选、排序和性能优化
 */
export class QueryUserDto extends PaginationDto {
  @ApiPropertyOptional({
    description: '关键词搜索(搜索nickname和phone)',
    example: '张三',
  })
  @IsOptional()
  @IsString({ message: '关键词必须是字符串' })
  keyword?: string;

  @ApiPropertyOptional({
    description: '搜索字段列表(指定搜索哪些字段,防止全表扫描)',
    example: ['nickname', 'phone'],
    type: [String],
  })
  @IsOptional()
  @IsArray({ message: '搜索字段必须是数组' })
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.split(',').map((s) => s.trim());
    }
    return value;
  })
  searchFields?: string[];

  @ApiPropertyOptional({
    description: '用户角色',
    enum: UserRole,
    example: UserRole.USER,
  })
  @IsOptional()
  @IsEnum(UserRole, { message: '角色值无效' })
  role?: UserRole;

  @ApiPropertyOptional({
    description: '用户状态',
    enum: UserStatus,
    example: UserStatus.ACTIVE,
  })
  @IsOptional()
  @IsEnum(UserStatus, { message: '状态值无效' })
  status?: UserStatus;

  @ApiPropertyOptional({
    description: '性别',
    enum: UserGender,
    example: UserGender.MALE,
  })
  @IsOptional()
  @IsEnum(UserGender, { message: '性别值无效' })
  gender?: UserGender;

  @ApiPropertyOptional({
    description: '区域代码(行政区划代码)',
    example: '110100',
  })
  @IsOptional()
  @IsString({ message: '区域代码必须是字符串' })
  areaCode?: string;

  @ApiPropertyOptional({
    description: '排序规则(格式: field:order,field:order)',
    example: 'createdAt:desc,nickname:asc',
  })
  @IsOptional()
  @IsString()
  sort?: string;

  @ApiPropertyOptional({
    description: '是否返回总数(count),设为false可优化性能',
    example: true,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'false' || value === false) return false;
    if (value === 'true' || value === true) return true;
    return true;
  })
  count?: boolean = true;

  @ApiPropertyOptional({
    description: '字段选择(basic:基础字段, full:完整字段)',
    example: 'basic',
    enum: ['basic', 'full'],
  })
  @IsOptional()
  @IsString()
  select?: 'basic' | 'full';
}
