import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Public } from '../../common/decorators/public.decorator';
import { QueryCourseDto } from './dto/query-course.dto';

/**
 * 课程浏览控制器(用户侧)
 * 用户浏览和搜索课程
 */
@ApiTags('课程浏览')
@Controller('courses')
@UseGuards(JwtAuthGuard)
export class CourseController {
  constructor() {}

  /**
   * 浏览/搜索课程列表
   */
  @Get()
  @Public()
  @ApiOperation({
    summary: '浏览/搜索课程',
    description: '用户浏览和搜索课程,支持多条件筛选、排序和分页',
  })
  @ApiResponse({
    status: 200,
    description: '获取成功',
    schema: {
      example: {
        code: 200,
        message: 'success',
        data: {
          data: [
            {
              id: '550e8400-e29b-41d4-a716-446655440000',
              title: '私人健身训练 - 减脂塑形',
              description: '专业私教一对一指导...',
              price: 299.00,
              durationMinutes: 60,
              level: 'beginner',
              tags: ['减脂', '塑形', '私教'],
              coverImage: 'https://example.com/course-cover.jpg',
              maxStudents: 1,
              enrolledCount: 5,
              isOnline: false,
              location: '北京市朝阳区某某健身房',
              coach: {
                id: '650e8400-e29b-41d4-a716-446655440001',
                userId: '750e8400-e29b-41d4-a716-446655440002',
                user: {
                  nickname: '李教练',
                  avatar: 'https://example.com/coach-avatar.jpg',
                },
                yearsOfExperience: 5,
                averageRating: 4.8,
                totalReviews: 120,
                city: '北京',
                isVerified: true,
              },
              createdAt: '2025-11-15T10:30:00.000Z',
            },
          ],
          total: 50,
          page: 1,
          limit: 10,
          totalPages: 5,
          hasNext: true,
          hasPrev: false,
        },
        timestamp: '2025-11-15T10:30:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 400, description: '请求参数验证失败' })
  async getCourses(@Query() queryDto: QueryCourseDto) {
    // TODO: 实现课程搜索逻辑
    // 1. 构建复杂查询条件(关键词、城市、价格区间等)
    // 2. 关联查询教练信息
    // 3. 只返回已上架(published)的课程
    // 4. 支持排序和分页
    return {
      message: '课程搜索功能待实现',
      query: queryDto,
    };
  }

  /**
   * 查看课程详情
   */
  @Get(':id')
  @Public()
  @ApiOperation({
    summary: '查看课程详情',
    description: '获取指定课程的详细信息,包含关联的教练简介',
  })
  @ApiParam({
    name: 'id',
    description: '课程ID',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: '获取成功',
    schema: {
      example: {
        code: 200,
        message: 'success',
        data: {
          id: '550e8400-e29b-41d4-a716-446655440000',
          coachId: '650e8400-e29b-41d4-a716-446655440001',
          title: '私人健身训练 - 减脂塑形',
          description: '专业私教一对一指导,针对性制定减脂塑形计划...',
          price: 299.00,
          durationMinutes: 60,
          level: 'beginner',
          tags: ['减脂', '塑形', '私教', '一对一'],
          coverImage: 'https://example.com/course-cover.jpg',
          images: [
            'https://example.com/img1.jpg',
            'https://example.com/img2.jpg',
          ],
          videos: ['https://example.com/intro.mp4'],
          maxStudents: 1,
          enrolledCount: 5,
          status: 'published',
          isOnline: false,
          location: '北京市朝阳区某某健身房',
          requirements: '无需基础,适合所有健身爱好者',
          objectives: '4周减重5-8kg,提升体能,养成健康生活习惯',
          coach: {
            id: '650e8400-e29b-41d4-a716-446655440001',
            userId: '750e8400-e29b-41d4-a716-446655440002',
            user: {
              id: '750e8400-e29b-41d4-a716-446655440002',
              nickname: '李教练',
              avatar: 'https://example.com/coach-avatar.jpg',
              phone: '138****0000',
            },
            description: '资深健身教练,擅长减脂塑形...',
            certifications: ['国家级健身教练证', 'NSCA-CPT'],
            specialties: ['减脂', '塑形', '力量训练'],
            yearsOfExperience: 5,
            photos: ['https://example.com/coach1.jpg'],
            city: '北京',
            province: '北京市',
            hourlyRate: 300.00,
            averageRating: 4.8,
            totalReviews: 120,
            totalStudents: 350,
            isVerified: true,
            isAcceptingStudents: true,
          },
          createdAt: '2025-11-15T10:30:00.000Z',
          updatedAt: '2025-11-15T10:30:00.000Z',
        },
        timestamp: '2025-11-15T10:30:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 404, description: '课程不存在或未上架' })
  async getCourse(@Param('id') courseId: string) {
    // TODO: 实现课程详情查询
    // 1. 查询课程基本信息
    // 2. 关联查询教练完整信息(CoachProfile + User)
    // 3. 只返回已上架(published)的课程
    return {
      message: '课程详情查询功能待实现',
      courseId,
    };
  }
}
