import {
  IsString,
  IsEmail,
  IsOptional,
  IsEnum,
  MinLength,
  MaxLength,
  IsPhoneNumber,
  IsDateString,
  Matches,
} from 'class-validator';
import { UserRole, UserGender } from '../entities/user.entity';

/**
 * 创建用户DTO
 */
export class CreateUserDto {
  @IsOptional()
  @IsString({ message: '手机号必须是字符串' })
  @IsPhoneNumber('CN', { message: '请输入有效的中国手机号' })
  phone?: string;

  @IsOptional()
  @IsEmail({}, { message: '请输入有效的邮箱地址' })
  email?: string;

  @IsOptional()
  @IsString({ message: '密码必须是字符串' })
  @MinLength(6, { message: '密码长度不能少于6位' })
  @MaxLength(20, { message: '密码长度不能超过20位' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]/, {
    message: '密码必须包含大小写字母和数字',
  })
  password?: string;

  @IsOptional()
  @IsString({ message: '昵称必须是字符串' })
  @MaxLength(50, { message: '昵称长度不能超过50个字符' })
  nickname?: string;

  @IsOptional()
  @IsString({ message: '真实姓名必须是字符串' })
  @MaxLength(50, { message: '真实姓名长度不能超过50个字符' })
  realName?: string;

  @IsOptional()
  @IsEnum(UserGender, { message: '性别值无效' })
  gender?: UserGender;

  @IsOptional()
  @IsDateString({}, { message: '生日必须是有效的日期格式' })
  birthday?: Date;

  @IsOptional()
  @IsString({ message: '头像URL必须是字符串' })
  avatar?: string;

  @IsOptional()
  @IsString({ message: '城市必须是字符串' })
  @MaxLength(100, { message: '城市长度不能超过100个字符' })
  city?: string;

  @IsOptional()
  @IsString({ message: '微信OpenID必须是字符串' })
  wechatOpenId?: string;

  @IsOptional()
  @IsString({ message: '微信UnionID必须是字符串' })
  wechatUnionId?: string;

  @IsOptional()
  @IsEnum(UserRole, { message: '角色值无效' })
  role?: UserRole = UserRole.USER;
}
