import { IsString, IsPhoneNumber, Length } from 'class-validator';

/**
 * 发送验证码DTO
 */
export class PhoneVerifyDto {
  @IsString({ message: '手机号必须是字符串' })
  @IsPhoneNumber('CN', { message: '请输入有效的中国手机号' })
  phone: string;
}

/**
 * 验证码登录DTO
 */
export class PhoneLoginDto extends PhoneVerifyDto {
  @IsString({ message: '验证码必须是字符串' })
  @Length(6, 6, { message: '验证码必须是6位数字' })
  code: string;
}
