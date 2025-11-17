import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsArray, IsNumber, IsOptional, ValidateNested, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

class AttachmentDto {
  @ApiProperty({
    description: '附件类型',
    example: 'video',
    enum: ['image', 'video'],
  })
  @IsEnum(['image', 'video'])
  type: 'image' | 'video';

  @ApiProperty({
    description: '附件URL',
    example: 'https://example.com/video.mp4',
  })
  @IsString()
  url: string;

  @ApiProperty({
    description: 'OSS对象键',
    example: 'uploads/xxx.mp4',
    required: false,
  })
  @IsOptional()
  @IsString()
  key?: string;
}

export class CreatePostDto {
  @ApiProperty({
    description: '帖子内容',
    example: '今天训练感觉特别棒！',
  })
  @IsString()
  text: string;

  @ApiProperty({
    description: '附件列表',
    type: [AttachmentDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttachmentDto)
  attachments?: AttachmentDto[];

  @ApiProperty({
    description: '纬度',
    example: 39.9042,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiProperty({
    description: '经度',
    example: 116.4074,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  longitude?: number;
}
