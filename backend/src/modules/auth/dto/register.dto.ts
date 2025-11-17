import {
  IsString,
  IsPhoneNumber,
  MinLength,
  MaxLength,
  Matches,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 用户注册DTO
 */
export class RegisterDto {
  @ApiProperty({
    description: '手机号',
    example: '13800138000',
    required: true,
  })
  @IsString({ message: '手机号必须是字符串' })
  @IsPhoneNumber('CN', { message: '请输入有效的中国手机号' })
  phone: string;

  @ApiProperty({
    description: '密码(6-20位,必须包含大小写字母和数字)',
    example: 'Password123',
    minLength: 6,
    maxLength: 20,
    required: true,
  })
  @IsString({ message: '密码必须是字符串' })
  @MinLength(6, { message: '密码长度不能少于6位' })
  @MaxLength(20, { message: '密码长度不能超过20位' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]/, {
    message: '密码必须包含大小写字母和数字',
  })
  password: string;

  @ApiProperty({
    description: '用户昵称',
    example: '健身爱好者',
    required: false,
    maxLength: 50,
  })
  @IsOptional()
  @IsString({ message: '昵称必须是字符串' })
  @MaxLength(50, { message: '昵称长度不能超过50个字符' })
  nickname?: string;
}
