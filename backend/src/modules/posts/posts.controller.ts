import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('M2-UGC')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: '创建帖子',
    description: 'SOP 4.3: 实现PG事务 + ES双写逻辑，创建UGC内容',
  })
  async create(@Req() req, @Body() dto: CreatePostDto) {
    const userId = req.user.userId;
    const post = await this.postsService.createPost(userId, dto);

    return {
      code: 201,
      message: 'success',
      data: post,
      timestamp: new Date().toISOString(),
    };
  }
}
