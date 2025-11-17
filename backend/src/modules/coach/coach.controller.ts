import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CoachService } from './coach.service';
import { CreateCoachApplicationDto } from './dto/create-coach-application.dto';
import { ApproveApplicationDto } from './dto/approve-application.dto';
import { RejectApplicationDto } from './dto/reject-application.dto';
import { CoachApplicationResponseDto } from './dto/coach-application-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '../user/entities/user.entity';
import { CoachApplicationStatus } from './entities/coach-application.entity';

@ApiTags('M1 Coach Management')
@Controller()
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CoachController {
  constructor(private readonly coachService: CoachService) {}

  @Post('coach-applications')
  @ApiOperation({ summary: 'Create coach application' })
  @ApiResponse({ status: 201, type: CoachApplicationResponseDto })
  async createApplication(
    @CurrentUser('userId') userId: string,
    @Body() dto: CreateCoachApplicationDto,
  ): Promise<CoachApplicationResponseDto> {
    return this.coachService.createApplication(userId, dto);
  }

  @Get('coach-applications/my')
  @ApiOperation({ summary: 'Get my coach application' })
  @ApiResponse({ status: 200, type: CoachApplicationResponseDto })
  async getMyApplication(
    @CurrentUser('userId') userId: string,
  ): Promise<CoachApplicationResponseDto | null> {
    return this.coachService.getMyApplication(userId);
  }

  @Get('admin/coach-applications')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get all coach applications (Admin only)' })
  @ApiResponse({ status: 200, type: [CoachApplicationResponseDto] })
  async getAllApplications(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('status') status?: CoachApplicationStatus,
  ) {
    return this.coachService.getAllApplications(page, limit, status);
  }

  @Post('admin/coach-applications/:id/approve')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Approve coach application (Admin only) - SOP 3.3 Core' })
  @ApiResponse({ status: 200, type: CoachApplicationResponseDto })
  async approveApplication(
    @Param('id') id: string,
    @CurrentUser('userId') adminUserId: string,
    @Body() dto: ApproveApplicationDto,
  ): Promise<CoachApplicationResponseDto> {
    return this.coachService.approveApplication(id, adminUserId, dto);
  }

  @Post('admin/coach-applications/:id/reject')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Reject coach application (Admin only)' })
  @ApiResponse({ status: 200, type: CoachApplicationResponseDto })
  async rejectApplication(
    @Param('id') id: string,
    @CurrentUser('userId') adminUserId: string,
    @Body() dto: RejectApplicationDto,
  ): Promise<CoachApplicationResponseDto> {
    return this.coachService.rejectApplication(id, adminUserId, dto);
  }
}
