import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CreateBookingDto } from './dto/create-booking.dto';

/**
 * 预约/订单控制器
 * 用户预约课程和管理订单
 */
@ApiTags('预约管理')
@ApiBearerAuth('JWT-auth')
@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingController {
  constructor() {}

  /**
   * 创建预约(下单)
   */
  @Post()
  @ApiOperation({
    summary: '预约课程',
    description: '用户预约课程,创建待支付订单,返回订单信息',
  })
  @ApiResponse({
    status: 201,
    description: '预约成功,订单创建',
    schema: {
      example: {
        code: 200,
        message: 'success',
        data: {
          order: {
            id: '850e8400-e29b-41d4-a716-446655440000',
            orderNumber: 'ORD20251115103000001',
            userId: '750e8400-e29b-41d4-a716-446655440002',
            courseId: '550e8400-e29b-41d4-a716-446655440000',
            amount: 299.00,
            discount: 0,
            finalAmount: 299.00,
            status: 'pending',
            paymentMethod: null,
            transactionId: null,
            notes: '希望周末上课,早上9-11点最佳',
            course: {
              id: '550e8400-e29b-41d4-a716-446655440000',
              title: '私人健身训练 - 减脂塑形',
              durationMinutes: 60,
              coach: {
                user: {
                  nickname: '李教练',
                },
              },
            },
            createdAt: '2025-11-15T10:30:00.000Z',
          },
          paymentInfo: {
            paymentDeadline: '2025-11-15T12:30:00.000Z',
            message: '请在2小时内完成支付,否则订单将自动取消',
          },
        },
        timestamp: '2025-11-15T10:30:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 400, description: '请求参数验证失败' })
  @ApiResponse({ status: 404, description: '课程不存在或已下架' })
  @ApiResponse({ status: 409, description: '课程已满员,无法预约' })
  @ApiResponse({ status: 401, description: '未授权' })
  async createBooking(
    @Body() createBookingDto: CreateBookingDto,
    @CurrentUser('userId') userId: string,
  ) {
    // TODO: 实现预约创建逻辑
    // 1. 验证课程存在且已上架(published)
    // 2. 检查课程是否还有名额(enrolledCount < maxStudents)
    // 3. 创建订单(Order)
    //    - 生成订单号(ORD + 时间戳 + 随机数)
    //    - 状态设置为 pending
    //    - 计算最终金额(支持优惠券/折扣)
    // 4. 设置支付超时时间(2小时)
    // 5. 返回订单信息
    return {
      message: '预约功能待实现',
      dto: createBookingDto,
      userId,
    };
  }

  /**
   * 获取我的预约列表
   */
  @Get()
  @ApiOperation({
    summary: '获取我的预约列表',
    description: '获取当前用户的所有预约订单',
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
              id: '850e8400-e29b-41d4-a716-446655440000',
              orderNumber: 'ORD20251115103000001',
              courseId: '550e8400-e29b-41d4-a716-446655440000',
              amount: 299.00,
              finalAmount: 299.00,
              status: 'pending',
              course: {
                id: '550e8400-e29b-41d4-a716-446655440000',
                title: '私人健身训练 - 减脂塑形',
                coverImage: 'https://example.com/course-cover.jpg',
                coach: {
                  user: {
                    nickname: '李教练',
                    avatar: 'https://example.com/coach-avatar.jpg',
                  },
                },
              },
              createdAt: '2025-11-15T10:30:00.000Z',
            },
          ],
          total: 1,
          page: 1,
          limit: 10,
        },
        timestamp: '2025-11-15T10:30:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 401, description: '未授权' })
  async getMyBookings(@CurrentUser('userId') userId: string) {
    // TODO: 实现获取用户预约列表
    // 1. 查询当前用户的所有订单
    // 2. 关联查询课程和教练信息
    // 3. 支持状态筛选和分页
    return {
      message: '获取预约列表功能待实现',
      userId,
    };
  }

  /**
   * 获取预约详情
   */
  @Get(':id')
  @ApiOperation({
    summary: '获取预约详情',
    description: '获取指定预约订单的详细信息',
  })
  @ApiParam({
    name: 'id',
    description: '订单ID',
    example: '850e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: '获取成功',
    schema: {
      example: {
        code: 200,
        message: 'success',
        data: {
          id: '850e8400-e29b-41d4-a716-446655440000',
          orderNumber: 'ORD20251115103000001',
          userId: '750e8400-e29b-41d4-a716-446655440002',
          courseId: '550e8400-e29b-41d4-a716-446655440000',
          amount: 299.00,
          discount: 0,
          finalAmount: 299.00,
          status: 'pending',
          paymentMethod: null,
          transactionId: null,
          paidAt: null,
          notes: '希望周末上课,早上9-11点最佳',
          course: {
            id: '550e8400-e29b-41d4-a716-446655440000',
            title: '私人健身训练 - 减脂塑形',
            description: '专业私教一对一指导...',
            price: 299.00,
            durationMinutes: 60,
            coverImage: 'https://example.com/course-cover.jpg',
            location: '北京市朝阳区某某健身房',
            coach: {
              id: '650e8400-e29b-41d4-a716-446655440001',
              user: {
                nickname: '李教练',
                avatar: 'https://example.com/coach-avatar.jpg',
                phone: '138****0000',
              },
              yearsOfExperience: 5,
              averageRating: 4.8,
            },
          },
          createdAt: '2025-11-15T10:30:00.000Z',
          updatedAt: '2025-11-15T10:30:00.000Z',
        },
        timestamp: '2025-11-15T10:30:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 404, description: '订单不存在' })
  @ApiResponse({ status: 403, description: '无权查看此订单' })
  async getBooking(
    @Param('id') orderId: string,
    @CurrentUser('userId') userId: string,
  ) {
    // TODO: 实现获取订单详情
    // 1. 查询订单信息
    // 2. 验证订单属于当前用户
    // 3. 关联查询课程和教练完整信息
    return {
      message: '获取订单详情功能待实现',
      orderId,
      userId,
    };
  }

  /**
   * 取消预约
   */
  @Patch(':id/cancel')
  @ApiOperation({
    summary: '取消预约',
    description: '取消待支付或已支付的订单',
  })
  @ApiParam({
    name: 'id',
    description: '订单ID',
    example: '850e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: '取消成功',
    schema: {
      example: {
        code: 200,
        message: 'success',
        data: {
          id: '850e8400-e29b-41d4-a716-446655440000',
          orderNumber: 'ORD20251115103000001',
          status: 'cancelled',
          cancelledAt: '2025-11-15T11:00:00.000Z',
          cancelReason: '用户主动取消',
          refundInfo: {
            willRefund: false,
            message: '待支付订单,无需退款',
          },
        },
        timestamp: '2025-11-15T11:00:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 404, description: '订单不存在' })
  @ApiResponse({ status: 403, description: '无权取消此订单' })
  @ApiResponse({ status: 400, description: '订单状态不允许取消' })
  async cancelBooking(
    @Param('id') orderId: string,
    @CurrentUser('userId') userId: string,
  ) {
    // TODO: 实现取消预约逻辑
    // 1. 验证订单属于当前用户
    // 2. 检查订单状态(只能取消pending或paid状态的订单)
    // 3. 更新订单状态为cancelled
    // 4. 如果已支付,创建退款申请
    // 5. 释放课程名额(enrolledCount - 1)
    return {
      message: '取消预约功能待实现',
      orderId,
      userId,
    };
  }
}
