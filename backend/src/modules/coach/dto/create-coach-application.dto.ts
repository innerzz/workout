import { IsString, IsNotEmpty, MinLength, MaxLength, IsOptional, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCoachApplicationDto {
  @ApiProperty({ description: 'Real name', example: 'Zhang Wei' })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(50)
  realName: string;

  @ApiProperty({ description: 'Bio', example: '5 years fitness coaching experience' })
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(500)
  bio: string;

  @ApiProperty({
    description: 'Certification photo URLs (OSS)',
    example: ['https://oss.example.com/cert1.jpg'],
    required: false
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  certifications?: string[];
}
