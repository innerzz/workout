import { PartialType } from '@nestjs/swagger';
import { CreateCourseDto } from './create-course.dto';

/**
 * 教练更新课程DTO
 * 所有字段都是可选的
 */
export class UpdateCourseDto extends PartialType(CreateCourseDto) {}
