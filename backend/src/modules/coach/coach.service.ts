import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { CoachApplication, CoachApplicationStatus } from './entities/coach-application.entity';
import { CoachProfile } from './entities/coach-profile.entity';
import { User, UserRole } from '../user/entities/user.entity';
import { CreateCoachApplicationDto } from './dto/create-coach-application.dto';
import { ApproveApplicationDto } from './dto/approve-application.dto';
import { RejectApplicationDto } from './dto/reject-application.dto';
import { CoachApplicationResponseDto } from './dto/coach-application-response.dto';
import { ImService } from '../im/im.service';
import { ElasticsearchService } from '@nestjs/elasticsearch';

@Injectable()
export class CoachService {
  private readonly logger = new Logger(CoachService.name);

  constructor(
    @InjectRepository(CoachApplication)
    private coachApplicationRepository: Repository<CoachApplication>,
    @InjectRepository(CoachProfile)
    private coachProfileRepository: Repository<CoachProfile>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private dataSource: DataSource,
    private imService: ImService,
    private elasticsearchService: ElasticsearchService,
  ) {}

  async createApplication(
    userId: string,
    dto: CreateCoachApplicationDto,
  ): Promise<CoachApplicationResponseDto> {
    this.logger.log(`[createApplication] User ${userId} creating application`);

    const existingApp = await this.coachApplicationRepository.findOne({
      where: { userId, status: CoachApplicationStatus.PENDING },
    });

    if (existingApp) {
      throw new ConflictException({
        errorCode: 'APPLICATION_EXISTS',
        message: 'Already have pending application',
      });
    }

    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException({ errorCode: 'USER_NOT_FOUND', message: 'User not found' });
    }

    if (user.role === UserRole.COACH) {
      throw new ConflictException({ errorCode: 'ALREADY_COACH', message: 'Already a coach' });
    }

    const application = this.coachApplicationRepository.create({
      userId,
      realName: dto.realName,
      bio: dto.bio,
      certifications: dto.certifications || [],
      status: CoachApplicationStatus.PENDING,
    });

    const saved = await this.coachApplicationRepository.save(application);
    this.logger.log(`[createApplication] SUCCESS - ${saved.id}`);
    return this.mapToDto(saved);
  }

  async getMyApplication(userId: string): Promise<CoachApplicationResponseDto | null> {
    const application = await this.coachApplicationRepository.findOne({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
    return application ? this.mapToDto(application) : null;
  }

  async getAllApplications(
    page: number = 1,
    limit: number = 20,
    status?: CoachApplicationStatus,
  ) {
    const query = this.coachApplicationRepository.createQueryBuilder('app');
    if (status) {
      query.where('app.status = :status', { status });
    }
    query.orderBy('app.created_at', 'DESC').skip((page - 1) * limit).take(limit);
    const [applications, total] = await query.getManyAndCount();
    return {
      items: applications.map(app => this.mapToDto(app)),
      total,
      page,
      limit,
    };
  }

  async approveApplication(
    applicationId: string,
    adminUserId: string,
    dto: ApproveApplicationDto,
  ): Promise<CoachApplicationResponseDto> {
    this.logger.log(`[approveApplication] Admin ${adminUserId} approving ${applicationId}`);

    const application = await this.coachApplicationRepository.findOne({
      where: { id: applicationId },
      relations: ['user'],
    });

    if (!application) {
      throw new NotFoundException({ errorCode: 'APPLICATION_NOT_FOUND', message: 'Not found' });
    }

    if (application.status !== CoachApplicationStatus.PENDING) {
      throw new BadRequestException({ errorCode: 'APPLICATION_ALREADY_REVIEWED', message: 'Already reviewed' });
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      this.logger.debug('[Five Steps - Step 1/6] Transaction started');

      application.status = CoachApplicationStatus.APPROVED;
      application.reviewedBy = adminUserId;
      application.reviewedAt = new Date();
      await queryRunner.manager.save(application);
      this.logger.debug('[Five Steps - Step 2/6] Application approved');

      const coachProfile = queryRunner.manager.create(CoachProfile, {
        userId: application.userId,
        realName: application.realName,
        bio: application.bio,
        certifications: application.certifications,
        latitude: dto.latitude || null,
        longitude: dto.longitude || null,
        areaCode: dto.areaCode || null,
        averageRating: 0,
        totalReviews: 0,
        isVerified: true,
        isAcceptingStudents: true,
      });
      const savedProfile = await queryRunner.manager.save(coachProfile);
      this.logger.debug(`[Five Steps - Step 3/6] CoachProfile created: ${savedProfile.id}`);

      await queryRunner.manager.update(User, { id: application.userId }, { role: UserRole.COACH });
      this.logger.debug('[Five Steps - Step 4/6] User role updated to COACH');

      await queryRunner.commitTransaction();
      this.logger.log('[Five Steps - PG Transaction COMMITTED]');

      try {
        this.logger.debug('[Five Steps - Step 5/6] Calling RongCloud SDK');
        await this.imService.getOrCreateToken(
          application.userId,
          application.realName,
          application.user?.avatar || 'https://via.placeholder.com/150',
        );
        this.logger.log('[Five Steps - Step 5/6] RongCloud registration SUCCESS');
      } catch (error) {
        this.logger.error(`[Five Steps - Step 5/6 FAILED] RongCloud error: ${error.message}`);
      }

      try {
        this.logger.debug('[Five Steps - Step 6/6] Writing to ES');
        const doc = {
          id: application.userId,
          realName: application.realName,
          real_name: application.realName,
          bio: application.bio,
          rating: savedProfile.averageRating,
          reviewCount: savedProfile.totalReviews,
          review_count: savedProfile.totalReviews,
          areaCode: dto.areaCode || '',
          area_code: dto.areaCode || '',
          location: dto.latitude && dto.longitude ? { lat: dto.latitude, lon: dto.longitude } : null,
          createdAt: new Date().toISOString(),
        };
        await this.elasticsearchService.index({
          index: 'coaches',
          id: application.userId,
          body: doc,
        });
        this.logger.log('[Five Steps - Step 6/6] ES index SUCCESS');
      } catch (error) {
        this.logger.error(`[Five Steps - Step 6/6 FAILED] ES error: ${error.message}`);
      }

      this.logger.log(`[approveApplication] SUCCESS - Five steps completed!`);
      return this.mapToDto(application);
    } catch (error) {
      if (queryRunner.isTransactionActive) {
        await queryRunner.rollbackTransaction();
      }
      throw new InternalServerErrorException({
        errorCode: 'APPROVAL_FAILED',
        message: 'Approval failed',
        detail: error.message,
      });
    } finally {
      await queryRunner.release();
    }
  }

  async rejectApplication(
    applicationId: string,
    adminUserId: string,
    dto: RejectApplicationDto,
  ): Promise<CoachApplicationResponseDto> {
    this.logger.log(`[rejectApplication] Admin ${adminUserId} rejecting ${applicationId}`);

    const application = await this.coachApplicationRepository.findOne({ where: { id: applicationId } });
    if (!application) {
      throw new NotFoundException({ errorCode: 'APPLICATION_NOT_FOUND', message: 'Not found' });
    }

    if (application.status !== CoachApplicationStatus.PENDING) {
      throw new BadRequestException({ errorCode: 'APPLICATION_ALREADY_REVIEWED', message: 'Already reviewed' });
    }

    application.status = CoachApplicationStatus.REJECTED;
    application.rejectReason = dto.rejectReason;
    application.reviewedBy = adminUserId;
    application.reviewedAt = new Date();

    const saved = await this.coachApplicationRepository.save(application);
    this.logger.log(`[rejectApplication] SUCCESS`);
    return this.mapToDto(saved);
  }

  private mapToDto(entity: CoachApplication): CoachApplicationResponseDto {
    return {
      id: entity.id,
      userId: entity.userId,
      realName: entity.realName,
      bio: entity.bio,
      certifications: entity.certifications,
      status: entity.status,
      rejectReason: entity.rejectReason,
      reviewedBy: entity.reviewedBy,
      reviewedAt: entity.reviewedAt,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}
