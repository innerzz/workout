import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CoachService } from './coach.service';
import { CoachController } from './coach.controller';
import { CoachApplication } from './entities/coach-application.entity';
import { CoachProfile } from './entities/coach-profile.entity';
import { User } from '../user/entities/user.entity';
import { ImModule } from '../im/im.module';
import { SearchModule } from '../search/search.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([CoachApplication, CoachProfile, User]),
    ImModule,
    SearchModule,
  ],
  controllers: [CoachController],
  providers: [CoachService],
  exports: [CoachService],
})
export class CoachModule {}
