import { ApiProperty } from '@nestjs/swagger';
import { CoachApplicationStatus } from '../entities/coach-application.entity';

export class CoachApplicationResponseDto {
  @ApiProperty({ description: 'Application ID' })
  id: string;

  @ApiProperty({ description: 'User ID' })
  userId: string;

  @ApiProperty({ description: 'Real name' })
  realName: string;

  @ApiProperty({ description: 'Bio' })
  bio: string;

  @ApiProperty({ description: 'Certifications', required: false })
  certifications?: string[];

  @ApiProperty({ description: 'Status', enum: CoachApplicationStatus })
  status: CoachApplicationStatus;

  @ApiProperty({ description: 'Reject reason', required: false })
  rejectReason?: string;

  @ApiProperty({ description: 'Reviewer ID', required: false })
  reviewedBy?: string;

  @ApiProperty({ description: 'Reviewed at', required: false })
  reviewedAt?: Date;

  @ApiProperty({ description: 'Created at' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated at' })
  updatedAt: Date;
}
