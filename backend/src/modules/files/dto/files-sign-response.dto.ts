import { ApiProperty } from '@nestjs/swagger';

export class FilesSignResponseDto {
  @ApiProperty({
    description: '上传URL',
    example: 'https://bucket.oss-cn-hangzhou.aliyuncs.com/uploads/xxx',
  })
  uploadUrl: string;

  @ApiProperty({
    description: '对象键',
    example: 'uploads/xxx.mp4',
  })
  objectKey: string;

  @ApiProperty({
    description: '临时访问凭证（STS Token）',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  securityToken: string;

  @ApiProperty({
    description: '访问密钥ID',
    example: 'LTAI4Fxxx',
  })
  accessKeyId: string;

  @ApiProperty({
    description: '访问密钥Secret',
    example: 'xxx',
  })
  accessKeySecret: string;

  @ApiProperty({
    description: '过期时间（秒）',
    example: 900,
  })
  expiration: number;
}
