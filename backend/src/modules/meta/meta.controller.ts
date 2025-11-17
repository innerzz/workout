import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { UserRole, UserStatus, UserGender } from '../user/entities/user.entity';
import { CourseStatus, CourseLevel } from '../course/entities/course.entity';
import { OrderStatus, PaymentMethod } from '../payment/entities/order.entity';

/**
 * 元数据/字典控制器
 * 提供前端所需的所有枚举值和字典数据
 */
@ApiTags('元数据')
@Controller('meta')
export class MetaController {
  /**
   * 获取所有字典数据
   * 包括枚举值和行政区划编码
   */
  @Get()
  @Public()
  @ApiOperation({
    summary: '获取元数据字典',
    description: '获取所有枚举(UserRole, UserStatus等)的键值对,以及行政区划编码',
  })
  @ApiResponse({
    status: 200,
    description: '获取成功',
    schema: {
      example: {
        code: 200,
        message: 'success',
        data: {
          userRole: {
            USER: '普通用户',
            COACH: '教练',
            ADMIN: '管理员',
          },
          userStatus: {
            ACTIVE: '正常',
            INACTIVE: '未激活',
            BANNED: '已禁用',
          },
          userGender: {
            MALE: '男',
            FEMALE: '女',
            OTHER: '其他',
          },
          courseStatus: {
            DRAFT: '草稿',
            PUBLISHED: '已上架',
            ARCHIVED: '已归档',
          },
          courseLevel: {
            BEGINNER: '初级',
            INTERMEDIATE: '中级',
            ADVANCED: '高级',
          },
          orderStatus: {
            PENDING: '待支付',
            PAID: '已支付',
            CANCELLED: '已取消',
            REFUNDED: '已退款',
            COMPLETED: '已完成',
          },
          paymentMethod: {
            WECHAT: '微信支付',
            ALIPAY: '支付宝',
            BANK_CARD: '银行卡',
          },
          areaCode: [
            {
              code: '110000',
              name: '北京市',
              level: 'province',
              children: [
                {
                  code: '110100',
                  name: '市辖区',
                  level: 'city',
                  children: [
                    { code: '110101', name: '东城区', level: 'district' },
                    { code: '110102', name: '西城区', level: 'district' },
                    { code: '110105', name: '朝阳区', level: 'district' },
                    { code: '110106', name: '丰台区', level: 'district' },
                  ],
                },
              ],
            },
            {
              code: '310000',
              name: '上海市',
              level: 'province',
              children: [
                {
                  code: '310100',
                  name: '市辖区',
                  level: 'city',
                  children: [
                    { code: '310101', name: '黄浦区', level: 'district' },
                    { code: '310104', name: '徐汇区', level: 'district' },
                    { code: '310105', name: '长宁区', level: 'district' },
                  ],
                },
              ],
            },
            {
              code: '440000',
              name: '广东省',
              level: 'province',
              children: [
                {
                  code: '440100',
                  name: '广州市',
                  level: 'city',
                  children: [
                    { code: '440103', name: '荔湾区', level: 'district' },
                    { code: '440104', name: '越秀区', level: 'district' },
                    { code: '440105', name: '海珠区', level: 'district' },
                  ],
                },
                {
                  code: '440300',
                  name: '深圳市',
                  level: 'city',
                  children: [
                    { code: '440303', name: '罗湖区', level: 'district' },
                    { code: '440304', name: '福田区', level: 'district' },
                    { code: '440305', name: '南山区', level: 'district' },
                  ],
                },
              ],
            },
          ],
        },
        timestamp: '2025-11-15T10:30:00.000Z',
      },
    },
  })
  getDictionary() {
    return {
      userRole: {
        [UserRole.USER]: '普通用户',
        [UserRole.COACH]: '教练',
        [UserRole.ADMIN]: '管理员',
      },
      userStatus: {
        [UserStatus.ACTIVE]: '正常',
        [UserStatus.INACTIVE]: '未激活',
        [UserStatus.BANNED]: '已禁用',
      },
      userGender: {
        [UserGender.MALE]: '男',
        [UserGender.FEMALE]: '女',
        [UserGender.OTHER]: '其他',
      },
      courseStatus: {
        [CourseStatus.DRAFT]: '草稿',
        [CourseStatus.PUBLISHED]: '已上架',
        [CourseStatus.ARCHIVED]: '已归档',
      },
      courseLevel: {
        [CourseLevel.BEGINNER]: '初级',
        [CourseLevel.INTERMEDIATE]: '中级',
        [CourseLevel.ADVANCED]: '高级',
      },
      orderStatus: {
        [OrderStatus.PENDING]: '待支付',
        [OrderStatus.PAID]: '已支付',
        [OrderStatus.CANCELLED]: '已取消',
        [OrderStatus.REFUNDED]: '已退款',
        [OrderStatus.COMPLETED]: '已完成',
      },
      paymentMethod: {
        [PaymentMethod.WECHAT]: '微信支付',
        [PaymentMethod.ALIPAY]: '支付宝',
        [PaymentMethod.BANK_CARD]: '银行卡',
      },
      // 行政区划编码(示例数据,生产环境应从数据库或配置文件读取完整数据)
      areaCode: this.getAreaCodeData(),
    };
  }

  /**
   * 获取行政区划编码数据
   * TODO: 生产环境应从数据库或配置文件读取完整的GB/T 2260数据
   */
  private getAreaCodeData() {
    // 这里仅提供示例数据,完整的行政区划数据应包含所有省市区
    return [
      {
        code: '110000',
        name: '北京市',
        level: 'province',
        children: [
          {
            code: '110100',
            name: '市辖区',
            level: 'city',
            children: [
              { code: '110101', name: '东城区', level: 'district' },
              { code: '110102', name: '西城区', level: 'district' },
              { code: '110105', name: '朝阳区', level: 'district' },
              { code: '110106', name: '丰台区', level: 'district' },
              { code: '110107', name: '石景山区', level: 'district' },
              { code: '110108', name: '海淀区', level: 'district' },
            ],
          },
        ],
      },
      {
        code: '310000',
        name: '上海市',
        level: 'province',
        children: [
          {
            code: '310100',
            name: '市辖区',
            level: 'city',
            children: [
              { code: '310101', name: '黄浦区', level: 'district' },
              { code: '310104', name: '徐汇区', level: 'district' },
              { code: '310105', name: '长宁区', level: 'district' },
              { code: '310106', name: '静安区', level: 'district' },
              { code: '310107', name: '普陀区', level: 'district' },
            ],
          },
        ],
      },
      {
        code: '440000',
        name: '广东省',
        level: 'province',
        children: [
          {
            code: '440100',
            name: '广州市',
            level: 'city',
            children: [
              { code: '440103', name: '荔湾区', level: 'district' },
              { code: '440104', name: '越秀区', level: 'district' },
              { code: '440105', name: '海珠区', level: 'district' },
              { code: '440106', name: '天河区', level: 'district' },
            ],
          },
          {
            code: '440300',
            name: '深圳市',
            level: 'city',
            children: [
              { code: '440303', name: '罗湖区', level: 'district' },
              { code: '440304', name: '福田区', level: 'district' },
              { code: '440305', name: '南山区', level: 'district' },
              { code: '440306', name: '宝安区', level: 'district' },
            ],
          },
        ],
      },
    ];
  }
}
