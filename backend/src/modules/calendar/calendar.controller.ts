import {
  Controller,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { QueryScheduleDto } from './dto/query-schedule.dto';

/**
 * 日历/课程表控制器
 * 用户和教练查看个人课程安排
 */
@ApiTags('日历管理')
@ApiBearerAuth('JWT-auth')
@Controller('calendar')
@UseGuards(JwtAuthGuard)
export class CalendarController {
  constructor() {}

  /**
   * 获取我的课程表
   */
  @Get('my-schedule')
  @ApiOperation({
    summary: '获取我的课程表',
    description: '获取当前用户(学员或教练)的个人课程安排,支持时间范围查询',
  })
  @ApiResponse({
    status: 200,
    description: '获取成功',
    schema: {
      example: {
        code: 200,
        message: 'success',
        data: {
          userType: 'student',
          schedules: [
            {
              date: '2025-11-20',
              events: [
                {
                  id: '850e8400-e29b-41d4-a716-446655440000',
                  orderId: '850e8400-e29b-41d4-a716-446655440000',
                  orderNumber: 'ORD20251115103000001',
                  startTime: '2025-11-20T09:00:00.000Z',
                  endTime: '2025-11-20T10:00:00.000Z',
                  status: 'paid',
                  course: {
                    id: '550e8400-e29b-41d4-a716-446655440000',
                    title: '私人健身训练 - 减脂塑形',
                    durationMinutes: 60,
                    location: '北京市朝阳区某某健身房',
                    isOnline: false,
                  },
                  coach: {
                    user: {
                      nickname: '李教练',
                      avatar: 'https://example.com/coach-avatar.jpg',
                      phone: '138****0000',
                    },
                  },
                  notes: '希望周末上课,早上9-11点最佳',
                },
              ],
            },
            {
              date: '2025-11-21',
              events: [],
            },
          ],
          summary: {
            totalEvents: 5,
            upcomingEvents: 3,
            completedEvents: 2,
            dateRange: {
              start: '2025-11-01T00:00:00.000Z',
              end: '2025-11-30T23:59:59.000Z',
            },
          },
        },
        timestamp: '2025-11-15T10:30:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: '教练视角 - 获取成功',
    schema: {
      example: {
        code: 200,
        message: 'success',
        data: {
          userType: 'coach',
          schedules: [
            {
              date: '2025-11-20',
              events: [
                {
                  id: '850e8400-e29b-41d4-a716-446655440000',
                  orderId: '850e8400-e29b-41d4-a716-446655440000',
                  orderNumber: 'ORD20251115103000001',
                  startTime: '2025-11-20T09:00:00.000Z',
                  endTime: '2025-11-20T10:00:00.000Z',
                  status: 'paid',
                  course: {
                    id: '550e8400-e29b-41d4-a716-446655440000',
                    title: '私人健身训练 - 减脂塑形',
                    durationMinutes: 60,
                    location: '北京市朝阳区某某健身房',
                    isOnline: false,
                  },
                  student: {
                    user: {
                      nickname: '张同学',
                      avatar: 'https://example.com/student-avatar.jpg',
                      phone: '139****0000',
                    },
                  },
                  notes: '希望周末上课,早上9-11点最佳',
                },
              ],
            },
          ],
          summary: {
            totalEvents: 12,
            upcomingEvents: 8,
            completedEvents: 4,
            dateRange: {
              start: '2025-11-01T00:00:00.000Z',
              end: '2025-11-30T23:59:59.000Z',
            },
          },
        },
        timestamp: '2025-11-15T10:30:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 400, description: '请求参数验证失败' })
  @ApiResponse({ status: 401, description: '未授权' })
  async getMySchedule(
    @Query() queryDto: QueryScheduleDto,
    @CurrentUser('userId') userId: string,
    @CurrentUser('role') userRole: string,
  ) {
    // TODO: 实现课程表查询逻辑
    // 1. 判断用户类型(学员 USER 或教练 COACH)
    // 2. 学员视角:
    //    - 查询用户的所有订单(Order)
    //    - 关联课程和教练信息
    //    - 按日期分组
    // 3. 教练视角:
    //    - 通过CoachProfile找到教练ID
    //    - 查询教练所有课程的订单
    //    - 关联课程和学员信息
    //    - 按日期分组
    // 4. 支持时间范围筛选
    // 5. 支持订单状态筛选(默认只显示已支付的)
    // 6. 返回按日期分组的课程安排
    return {
      message: '课程表查询功能待实现',
      query: queryDto,
      userId,
      userRole,
    };
  }

  /**
   * 获取课程统计信息
   */
  @Get('statistics')
  @ApiOperation({
    summary: '获取课程统计',
    description: '获取当前用户的课程统计数据',
  })
  @ApiResponse({
    status: 200,
    description: '获取成功',
    schema: {
      example: {
        code: 200,
        message: 'success',
        data: {
          userType: 'student',
          totalCourses: 15,
          completedCourses: 10,
          upcomingCourses: 5,
          totalSpent: 4485.00,
          thisMonth: {
            courses: 3,
            spent: 897.00,
          },
          favoriteCoach: {
            nickname: '李教练',
            avatar: 'https://example.com/coach-avatar.jpg',
            coursesTaken: 8,
          },
        },
        timestamp: '2025-11-15T10:30:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 401, description: '未授权' })
  async getStatistics(
    @CurrentUser('userId') userId: string,
    @CurrentUser('role') userRole: string,
  ) {
    // TODO: 实现统计数据查询
    // 学员统计:
    // - 总课程数、已完成、即将开始
    // - 总消费金额
    // - 本月数据
    // - 最常合作的教练
    // 教练统计:
    // - 总授课数、已完成、即将开始
    // - 总收入
    // - 本月数据
    // - 学员数量
    return {
      message: '统计数据查询功能待实现',
      userId,
      userRole,
    };
  }
}
