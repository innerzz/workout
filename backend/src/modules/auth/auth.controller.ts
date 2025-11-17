import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { WechatLoginDto } from './dto/wechat-login.dto';
import { PhoneVerifyDto, PhoneLoginDto } from './dto/phone-verify.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { Public } from '../../common/decorators/public.decorator';

/**
 * 认证控制器
 * 处理用户注册、登录等认证相关接口
 */
@ApiTags('认证')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * 用户注册
   */
  @Post('register')
  @Public()
  @ApiOperation({ summary: '用户注册', description: '使用手机号和密码注册新用户' })
  @ApiResponse({
    status: 201,
    description: '注册成功,返回JWT token和用户信息',
    schema: {
      example: {
        code: 200,
        message: 'success',
        data: {
          accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
          refreshToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.refresh...',
          tokenType: 'Bearer',
          expiresIn: 7200,
          refreshExpiresIn: 604800,
          user: {
            id: 'uuid',
            phone: '13800138000',
            email: null,
            nickname: '用户昵称',
            avatar: null,
            role: 'USER',
            status: 'ACTIVE',
          },
        },
        timestamp: '2025-11-15T10:30:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 409, description: '手机号已被注册' })
  @ApiResponse({ status: 400, description: '请求参数验证失败' })
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  /**
   * 用户登录(手机号+密码)
   */
  @UseGuards(LocalAuthGuard)
  @Post('login')
  @Public()
  @ApiOperation({ summary: '用户登录', description: '使用手机号和密码登录' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({
    status: 200,
    description: '登录成功,返回JWT token和用户信息',
    schema: {
      example: {
        code: 200,
        message: 'success',
        data: {
          accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
          refreshToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.refresh...',
          tokenType: 'Bearer',
          expiresIn: 7200,
          refreshExpiresIn: 604800,
          user: {
            id: 'uuid',
            phone: '13800138000',
            email: 'user@example.com',
            nickname: '用户昵称',
            avatar: 'https://example.com/avatar.jpg',
            role: 'USER',
            status: 'ACTIVE',
          },
        },
        timestamp: '2025-11-15T10:30:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 401, description: '手机号或密码错误' })
  async login(@Request() req) {
    return this.authService.login(req.user);
  }

  /**
   * 微信登录
   * TODO: 需要集成微信SDK
   */
  @Post('wechat-login')
  @Public()
  @ApiOperation({ summary: '微信登录', description: '使用微信授权码登录(待实现)' })
  @ApiResponse({ status: 200, description: '功能待实现' })
  async wechatLogin(@Body() wechatDto: WechatLoginDto) {
    // TODO: 实现微信登录逻辑
    // 1. 使用code换取openId和unionId
    // 2. 调用authService.loginWithWechat
    return {
      message: '微信登录功能待实现',
      code: wechatDto.code,
    };
  }

  /**
   * 发送短信验证码
   * TODO: 需要集成短信服务(阿里云SMS等)
   */
  @Post('phone-verify')
  @Public()
  @ApiOperation({ summary: '发送短信验证码', description: '发送6位数字验证码到指定手机号(待实现)' })
  @ApiResponse({ status: 200, description: '功能待实现' })
  async sendVerificationCode(@Body() phoneVerifyDto: PhoneVerifyDto) {
    // TODO: 实现短信验证码发送
    // 1. 生成6位随机验证码
    // 2. 存入Redis(5分钟过期)
    // 3. 调用短信服务发送
    return {
      message: '验证码已发送',
      phone: phoneVerifyDto.phone,
    };
  }

  /**
   * 手机验证码登录
   * TODO: 需要实现验证码验证逻辑
   */
  @Post('phone-login')
  @Public()
  @ApiOperation({ summary: '手机验证码登录', description: '使用手机号和验证码登录(待实现)' })
  @ApiResponse({
    status: 200,
    description: '登录成功,返回JWT token和用户信息',
    schema: {
      example: {
        code: 200,
        message: 'success',
        data: {
          accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
          refreshToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.refresh...',
          tokenType: 'Bearer',
          expiresIn: 7200,
          refreshExpiresIn: 604800,
          user: {
            id: 'uuid',
            phone: '13800138000',
            email: null,
            nickname: '新用户',
            avatar: null,
            role: 'USER',
            status: 'ACTIVE',
          },
        },
        timestamp: '2025-11-15T10:30:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 401, description: '验证码错误或已过期' })
  async phoneLogin(@Body() phoneLoginDto: PhoneLoginDto) {
    // TODO: 实现手机号验证码登录
    // 1. 从Redis获取验证码并验证
    // 2. 验证通过后查找或创建用户
    // 3. 生成JWT token返回
    return {
      message: '手机验证码登录功能待实现',
      phone: phoneLoginDto.phone,
    };
  }

  /**
   * 刷新访问令牌
   * 使用refreshToken换取新的accessToken
   */
  @Post('refresh')
  @Public()
  @ApiOperation({
    summary: '刷新访问令牌',
    description: '使用refreshToken换取新的accessToken,延长登录状态',
  })
  @ApiResponse({
    status: 200,
    description: '刷新成功,返回新的token',
    schema: {
      example: {
        code: 200,
        message: 'success',
        data: {
          accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.new...',
          refreshToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.new_refresh...',
          tokenType: 'Bearer',
          expiresIn: 7200,
          refreshExpiresIn: 604800,
        },
        timestamp: '2025-11-15T10:30:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 401, description: 'refreshToken无效或已过期' })
  async refresh(@Body() refreshTokenDto: RefreshTokenDto) {
    return this.authService.refreshToken(refreshTokenDto.refreshToken);
  }
}
