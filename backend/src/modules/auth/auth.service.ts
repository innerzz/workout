import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserService } from '../user/user.service';
import { User } from '../user/entities/user.entity';
import { RegisterDto } from './dto/register.dto';

/**
 * JWT Payload接口
 */
export interface JwtPayload {
  sub: string;
  userId: string;
  phone?: string;
  email?: string;
  role: string;
}

/**
 * 认证服务
 */
@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async validateUser(phone: string, password: string): Promise<any> {
    const user = await this.userService.findByPhone(phone);
    if (!user) {
      throw new UnauthorizedException({
        message: '手机号或密码错误',
        errorCode: 'INVALID_CREDENTIALS',
      });
    }

    const isPasswordValid = await this.userService.validatePassword(
      user,
      password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException({
        message: '手机号或密码错误',
        errorCode: 'INVALID_CREDENTIALS',
      });
    }

    const { password: _, ...result } = user;
    return result;
  }

  /**
   * 生成JWT token并返回用户信息 (P0.5契约)
   */
  async login(user: User) {
    const payload: JwtPayload = {
      sub: user.id,
      userId: user.id,
      phone: user.phone,
      email: user.email,
      role: user.role,
    };

    // P0.5: accessToken有效期2小时
    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_SECRET'),
      expiresIn: '2h',
    });

    // P0.5: refreshToken有效期7天
    const refreshToken = this.jwtService.sign(
      { ...payload, type: 'refresh' },
      {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
        expiresIn: '7d',
      },
    );

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: 7200, // 2小时 = 7200秒
      refreshExpiresIn: 604800, // 7天 = 604800秒
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        nickname: user.nickname,
        avatar: user.avatar,
        role: user.role,
        status: user.status,
      },
    };
  }

  /**
   * 用户注册
   */
  async register(registerDto: RegisterDto) {
    // 检查手机号是否已注册
    const existingUser = await this.userService.findByPhone(registerDto.phone);
    if (existingUser) {
      throw new ConflictException('该手机号已被注册');
    }

    // 创建新用户
    const user = await this.userService.create({
      phone: registerDto.phone,
      password: registerDto.password,
      nickname: registerDto.nickname,
    });

    // 返回登录token
    return this.login(user);
  }

  async loginWithWechat(wechatData: {
    openId: string;
    unionId?: string;
    nickName?: string;
    avatar?: string;
  }) {
    // 查找或创建微信用户
    let user = await this.userService.findByWechatOpenId(wechatData.openId);

    if (!user) {
      // 创建新的微信用户
      user = await this.userService.create({
        wechatOpenId: wechatData.openId,
        wechatUnionId: wechatData.unionId,
        nickname: wechatData.nickName,
        avatar: wechatData.avatar,
      });
    }

    return this.login(user);
  }

  async validateJwtPayload(payload: JwtPayload): Promise<User> {
    const user = await this.userService.findOne(payload.sub);
    if (!user) {
      throw new UnauthorizedException('用户不存在');
    }
    return user;
  }

  /**
   * 刷新访问令牌 (P0.5契约)
   */
  async refreshToken(refreshToken: string) {
    try {
      // 验证refreshToken
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });

      // 检查token类型
      if (payload.type !== 'refresh') {
        throw new UnauthorizedException({
          message: 'Invalid token type',
          errorCode: 'INVALID_TOKEN',
        });
      }

      // 获取用户信息
      const user = await this.userService.findOne(payload.sub);
      if (!user) {
        throw new UnauthorizedException({
          message: '用户不存在',
          errorCode: 'USER_NOT_FOUND',
        });
      }

      // 生成新的token对
      const newPayload: JwtPayload = {
        sub: user.id,
        userId: user.id,
        phone: user.phone,
        email: user.email,
        role: user.role,
      };

      const newAccessToken = this.jwtService.sign(newPayload, {
        secret: this.configService.get('JWT_SECRET'),
        expiresIn: '2h',
      });

      const newRefreshToken = this.jwtService.sign(
        { ...newPayload, type: 'refresh' },
        {
          secret: this.configService.get('JWT_REFRESH_SECRET'),
          expiresIn: '7d',
        },
      );

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
        tokenType: 'Bearer',
        expiresIn: 7200,
        refreshExpiresIn: 604800,
      };
    } catch (error) {
      throw new UnauthorizedException({
        message: 'refreshToken无效或已过期',
        errorCode: 'INVALID_REFRESH_TOKEN',
      });
    }
  }
}
