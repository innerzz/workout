import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

/**
 * 微信登录DTO
 */
export class WechatLoginDto {
  @IsString({ message: '微信授权码必须是字符串' })
  @IsNotEmpty({ message: '微信授权码不能为空' })
  code: string;

  @IsOptional()
  @IsString({ message: '昵称必须是字符串' })
  nickname?: string;

  @IsOptional()
  @IsString({ message: '头像URL必须是字符串' })
  avatar?: string;
}
