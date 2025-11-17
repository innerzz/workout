import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { ElasticsearchService } from '@nestjs/elasticsearch';
import { ConfigService } from '@nestjs/config';
import { Post } from './entities/post.entity';
import { CreatePostDto } from './dto/create-post.dto';

@Injectable()
export class PostsService {
  private readonly logger = new Logger(PostsService.name);
  private readonly esIndexName = 'posts';

  constructor(
    @InjectRepository(Post)
    private readonly postRepository: Repository<Post>,
    private readonly dataSource: DataSource,
    private readonly elasticsearchService: ElasticsearchService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * 创建帖子
   * SOP 4.3: 双写逻辑 - PG事务 + ES同步
   * 1. 先写入PG（真相）
   * 2. 再写入ES（搜索）
   */
  async createPost(authorId: string, dto: CreatePostDto): Promise<Post> {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      this.logger.log(`[createPost] Starting transaction for author: ${authorId}`);

      // Step 1: 写入PG (真相)
      const post = queryRunner.manager.create(Post, {
        authorId,
        text: dto.text,
        attachments: dto.attachments || [],
        latitude: dto.latitude,
        longitude: dto.longitude,
      });

      const savedPost = await queryRunner.manager.save(Post, post);

      this.logger.log(`[createPost] Post saved to PG: ${savedPost.id}`);

      // Step 2: 写入ES (搜索)
      try {
        await this.elasticsearchService.index({
          index: this.esIndexName,
          id: savedPost.id,
          body: {
            id: savedPost.id,
            authorId: savedPost.authorId,
            title: this.extractTitle(savedPost.text),
            contentPreview: this.truncateText(savedPost.text, 100),
            mediaUrl: savedPost.attachments?.[0]?.url || '',
            authorName: '匿名用户', // TODO: 从User表获取真实姓名
            likeCount: savedPost.likeCount,
            commentCount: savedPost.commentCount,
            createdAt: savedPost.createdAt,
            location: savedPost.latitude && savedPost.longitude
              ? {
                  lat: Number(savedPost.latitude),
                  lon: Number(savedPost.longitude),
                }
              : null,
          },
        });

        this.logger.log(`[createPost] Post indexed to ES: ${savedPost.id}`);
      } catch (esError) {
        // ES写入失败，记录日志但不影响主流程
        this.logger.error(
          `[createPost] ES indexing failed for post: ${savedPost.id}`,
          esError.stack,
        );
        // TODO: 发送告警到监控系统
      }

      // 提交事务
      await queryRunner.commitTransaction();

      this.logger.log(`[createPost] Post created successfully: ${savedPost.id}`);
      return savedPost;
    } catch (error) {
      // 回滚事务
      await queryRunner.rollbackTransaction();
      this.logger.error(`[createPost] Transaction failed: ${error.message}`, error.stack);
      throw error;
    } finally {
      // 释放连接
      await queryRunner.release();
    }
  }

  /**
   * 提取标题（文本前50个字符）
   */
  private extractTitle(text: string): string {
    return text.length > 50 ? `${text.substring(0, 50)}...` : text;
  }

  /**
   * 截断文本
   */
  private truncateText(text: string, maxLength: number): string {
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  }

  /**
   * 获取帖子详情
   */
  async findOne(id: string): Promise<Post | null> {
    return this.postRepository.findOne({
      where: { id },
      relations: ['author'],
    });
  }

  /**
   * 获取用户帖子列表
   */
  async findByAuthor(
    authorId: string,
    page: number = 1,
    limit: number = 20,
  ): Promise<{ items: Post[]; total: number }> {
    const [items, total] = await this.postRepository.findAndCount({
      where: { authorId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { items, total };
  }

  /**
   * 检查ES连接健康状态
   */
  async checkEsHealth(): Promise<boolean> {
    try {
      await this.elasticsearchService.ping();
      return true;
    } catch (error) {
      this.logger.warn(`[ES Health Check] Failed: ${error.message}`);
      return false;
    }
  }
}
