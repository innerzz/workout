import {
  IsOptional,
  IsString,
  IsEnum,
  IsNumber,
  Min,
  Max,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { CourseLevel } from '../entities/course.entity';

/**
 * 查询课程DTO
 * 支持多条件筛选和分页
 */
export class QueryCourseDto extends PaginationDto {
  @ApiPropertyOptional({
    description: '搜索关键词(课程标题、描述)',
    example: '减脂',
  })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiPropertyOptional({
    description: '城市筛选',
    example: '北京',
  })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({
    description: '教练ID筛选',
    example: '650e8400-e29b-41d4-a716-446655440001',
  })
  @IsOptional()
  @IsString()
  coachId?: string;

  @ApiPropertyOptional({
    description: '课程难度等级',
    enum: CourseLevel,
    example: CourseLevel.BEGINNER,
  })
  @IsOptional()
  @IsEnum(CourseLevel)
  level?: CourseLevel;

  @ApiPropertyOptional({
    description: '最低价格(元)',
    example: 100,
    minimum: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  priceMin?: number;

  @ApiPropertyOptional({
    description: '最高价格(元)',
    example: 500,
    minimum: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  priceMax?: number;

  @ApiPropertyOptional({
    description: '是否线上课程',
    example: false,
  })
  @IsOptional()
  @Type(() => Boolean)
  isOnline?: boolean;

  @ApiPropertyOptional({
    description: '课程标签筛选',
    example: '减脂',
  })
  @IsOptional()
  @IsString()
  tag?: string;

  @ApiPropertyOptional({
    description: '排序字段',
    enum: ['price', 'createdAt', 'enrolledCount', 'rating'],
    example: 'price',
  })
  @IsOptional()
  @IsString()
  sortBy?: 'price' | 'createdAt' | 'enrolledCount' | 'rating';

  @ApiPropertyOptional({
    description: '排序方向',
    enum: ['ASC', 'DESC'],
    example: 'ASC',
  })
  @IsOptional()
  @IsString()
  sortOrder?: 'ASC' | 'DESC';
}
