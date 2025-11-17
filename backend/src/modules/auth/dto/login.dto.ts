import { IsString, IsPhoneNumber, MinLength } from 'class-validator';

/**
 * 用户登录DTO
 */
export class LoginDto {
  @IsString({ message: '手机号必须是字符串' })
  @IsPhoneNumber('CN', { message: '请输入有效的中国手机号' })
  phone: string;

  @IsString({ message: '密码必须是字符串' })
  @MinLength(6, { message: '密码长度不能少于6位' })
  password: string;
}
