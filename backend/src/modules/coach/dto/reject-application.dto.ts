import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * ÒÝYÃ3÷ DTO
 */
export class RejectApplicationDto {
  @ApiProperty({ description: 'ÒÝŸà', example: 'Certifications are insufficient' })
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(500)
  rejectReason: string;
}
