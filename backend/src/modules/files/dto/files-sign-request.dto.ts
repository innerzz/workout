import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, Max, Min } from 'class-validator';

export class FilesSignRequestDto {
  @ApiProperty({
    description: '文件名',
    example: 'video.mp4',
  })
  @IsString()
  filename: string;

  @ApiProperty({
    description: '文件大小（字节）',
    example: 1048576,
    minimum: 1,
    maximum: 524288000,
  })
  @IsNumber()
  @Min(1)
  @Max(524288000)
  size: number;

  @ApiProperty({
    description: 'MIME类型',
    example: 'video/mp4',
    required: false,
  })
  @IsOptional()
  @IsString()
  mimetype?: string;
}
