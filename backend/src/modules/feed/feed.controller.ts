import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { FeedService } from './feed.service';
import { FeedNearbyRequestDto } from './dto/feed-nearby-request.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('M2-UGC')
@Controller('feed')
export class FeedController {
  constructor(private readonly feedService: FeedService) {}

  @Get('nearby')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: '获取附近的Feed流',
    description: 'SOP 1.5: 基于经纬度与半径的附近内容流，返回扁平化的FeedCard列表',
  })
  async getNearby(@Query() dto: FeedNearbyRequestDto) {
    const data = await this.feedService.getNearbyFeeds(dto);
    return {
      code: 200,
      message: 'success',
      data,
      timestamp: new Date().toISOString(),
    };
  }
}
