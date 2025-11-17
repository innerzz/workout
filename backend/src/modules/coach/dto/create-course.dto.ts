import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsArray,
  Min,
  Max,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CourseLevel } from '../../course/entities/course.entity';

/**
 * 教练创建课程DTO
 */
export class CreateCourseDto {
  @ApiProperty({
    description: '课程标题',
    example: '私人健身训练 - 减脂塑形',
    minLength: 5,
    maxLength: 100,
  })
  @IsString({ message: '课程标题必须是字符串' })
  @MinLength(5, { message: '课程标题至少5个字符' })
  @MaxLength(100, { message: '课程标题最多100个字符' })
  title: string;

  @ApiProperty({
    description: '课程详细描述',
    example: '专业私教一对一指导,针对性制定减脂塑形计划,包含有氧训练、力量训练和饮食建议...',
    minLength: 20,
    maxLength: 2000,
  })
  @IsString({ message: '课程描述必须是字符串' })
  @MinLength(20, { message: '课程描述至少20个字符' })
  @MaxLength(2000, { message: '课程描述最多2000个字符' })
  description: string;

  @ApiProperty({
    description: '课程价格(元)',
    example: 299.00,
    minimum: 0,
    maximum: 99999,
  })
  @IsNumber({}, { message: '价格必须是数字' })
  @Min(0, { message: '价格不能为负数' })
  @Max(99999, { message: '价格不能超过99999元' })
  price: number;

  @ApiProperty({
    description: '课程时长(分钟)',
    example: 60,
    minimum: 15,
    maximum: 480,
  })
  @IsNumber({}, { message: '课程时长必须是数字' })
  @Min(15, { message: '课程时长至少15分钟' })
  @Max(480, { message: '课程时长最多480分钟(8小时)' })
  durationMinutes: number;

  @ApiProperty({
    description: '课程难度等级',
    enum: CourseLevel,
    example: CourseLevel.BEGINNER,
  })
  @IsEnum(CourseLevel, { message: '课程难度等级无效' })
  level: CourseLevel;

  @ApiPropertyOptional({
    description: '课程标签',
    example: ['减脂', '塑形', '私教', '一对一'],
    type: [String],
  })
  @IsOptional()
  @IsArray({ message: '标签必须是数组' })
  @IsString({ each: true, message: '每个标签必须是字符串' })
  tags?: string[];

  @ApiPropertyOptional({
    description: '课程封面图片URL',
    example: 'https://example.com/course-cover.jpg',
  })
  @IsOptional()
  @IsString({ message: '封面图片URL必须是字符串' })
  coverImage?: string;

  @ApiPropertyOptional({
    description: '课程详情图片URLs',
    example: ['https://example.com/img1.jpg', 'https://example.com/img2.jpg'],
    type: [String],
  })
  @IsOptional()
  @IsArray({ message: '图片列表必须是数组' })
  @IsString({ each: true, message: '每个图片URL必须是字符串' })
  images?: string[];

  @ApiPropertyOptional({
    description: '课程视频URLs',
    example: ['https://example.com/intro.mp4'],
    type: [String],
  })
  @IsOptional()
  @IsArray({ message: '视频列表必须是数组' })
  @IsString({ each: true, message: '每个视频URL必须是字符串' })
  videos?: string[];

  @ApiProperty({
    description: '最大学员数',
    example: 1,
    minimum: 1,
    maximum: 50,
  })
  @IsNumber({}, { message: '最大学员数必须是数字' })
  @Min(1, { message: '最大学员数至少为1' })
  @Max(50, { message: '最大学员数不能超过50' })
  maxStudents: number;

  @ApiProperty({
    description: '是否线上课程',
    example: false,
  })
  @IsBoolean({ message: '是否线上课程必须是布尔值' })
  isOnline: boolean;

  @ApiPropertyOptional({
    description: '上课地点(线下课程必填)',
    example: '北京市朝阳区某某健身房',
  })
  @IsOptional()
  @IsString({ message: '上课地点必须是字符串' })
  @MaxLength(200, { message: '上课地点最多200个字符' })
  location?: string;

  @ApiPropertyOptional({
    description: '课程要求',
    example: '无需基础,适合所有健身爱好者',
    maxLength: 500,
  })
  @IsOptional()
  @IsString({ message: '课程要求必须是字符串' })
  @MaxLength(500, { message: '课程要求最多500个字符' })
  requirements?: string;

  @ApiPropertyOptional({
    description: '课程目标',
    example: '4周减重5-8kg,提升体能,养成健康生活习惯',
    maxLength: 500,
  })
  @IsOptional()
  @IsString({ message: '课程目标必须是字符串' })
  @MaxLength(500, { message: '课程目标最多500个字符' })
  objectives?: string;
}
