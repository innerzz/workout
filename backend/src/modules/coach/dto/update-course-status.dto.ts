import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { CourseStatus } from '../../course/entities/course.entity';

/**
 * 更新课程状态DTO
 */
export class UpdateCourseStatusDto {
  @ApiProperty({
    description: '课程状态',
    enum: CourseStatus,
    example: CourseStatus.PUBLISHED,
    enumName: 'CourseStatus',
  })
  @IsEnum(CourseStatus, { message: '课程状态无效' })
  status: CourseStatus;
}
