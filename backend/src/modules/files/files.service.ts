import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OSS = require('ali-oss');
import { FilesSignRequestDto } from './dto/files-sign-request.dto';
import { FilesSignResponseDto } from './dto/files-sign-response.dto';

@Injectable()
export class FilesService {
  private ossClient: OSS;
  private bucket: string;
  private region: string;

  constructor(private configService: ConfigService) {
    // 初始化OSS客户端
    this.region = this.configService.get<string>('OSS_REGION', 'oss-cn-hangzhou');
    this.bucket = this.configService.get<string>('OSS_BUCKET', '');

    // 只在非MOCK模式且有OSS配置时初始化客户端
    const mockMode = this.configService.get<boolean>('MOCK_OSS_MODE', false);
    if (!mockMode && this.configService.get('OSS_ACCESS_KEY_ID')) {
      this.ossClient = new OSS({
        region: this.region,
        accessKeyId: this.configService.get<string>('OSS_ACCESS_KEY_ID'),
        accessKeySecret: this.configService.get<string>('OSS_ACCESS_KEY_SECRET'),
      });
    }
  }

  /**
   * 生成STS临时上传凭证
   * SOP 4.1: 严禁文件上传到后端，返回STS凭证供前端直传OSS
   */
  async generateSignedUrl(dto: FilesSignRequestDto): Promise<FilesSignResponseDto> {
    const mockMode = this.configService.get<boolean>('MOCK_OSS_MODE', false);

    // MOCK模式：返回模拟凭证
    if (mockMode) {
      return this.getMockSignedUrl(dto);
    }

    try {
      // 验证OSS配置
      if (!this.configService.get('OSS_ACCESS_KEY_ID')) {
        throw new BadRequestException({
          errorCode: 'OSS_CONFIG_MISSING',
          message: 'OSS配置缺失',
          detail: '请在.env中配置OSS_ACCESS_KEY_ID和OSS_ACCESS_KEY_SECRET',
        });
      }

      // 生成唯一对象键
      const timestamp = Date.now();
      const randomStr = Math.random().toString(36).substring(2, 8);
      const extension = dto.filename.split('.').pop();
      const objectKey = `uploads/${timestamp}-${randomStr}.${extension}`;

      // 创建STS临时访问凭证
      const policy = {
        expiration: this.getExpirationTime(), // 15分钟后过期
        conditions: [
          { bucket: this.bucket },
          ['starts-with', '$key', 'uploads/'],
          ['content-length-range', 1, dto.size],
          ...(dto.mimetype
            ? [['eq', '$Content-Type', dto.mimetype]]
            : []),
        ],
      };

      const STSOptions = {
        method: 'PUT',
        'Content-Type': dto.mimetype || 'application/octet-stream',
      };

      // 获取STS临时凭证
      const stsToken = await this.ossClient.sts.getSecurityToken();
      const accessKeyId = stsToken.credentials.accessKeyId;
      const accessKeySecret = stsToken.credentials.accessKeySecret;
      const securityToken = stsToken.credentials.securityToken;

      // 生成上传URL（OSS中国站）
      const uploadUrl = `https://${this.bucket}.${this.region}.aliyuncs.com/${objectKey}`;

      return {
        uploadUrl,
        objectKey,
        securityToken,
        accessKeyId,
        accessKeySecret,
        expiration: 900, // 15分钟
      };
    } catch (error) {
      throw new BadRequestException({
        errorCode: 'OSS_SIGN_FAILED',
        message: '生成上传凭证失败',
        detail: error.message,
      });
    }
  }

  /**
   * MOCK模式：返回模拟凭证
   * 开发环境使用，不需真实OSS配置
   */
  private getMockSignedUrl(dto: FilesSignRequestDto): FilesSignResponseDto {
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 8);
    const extension = dto.filename.split('.').pop() || 'dat';
    const objectKey = `uploads/${timestamp}-${randomStr}.${extension}`;

    // 返回模拟的OSS URL
    const uploadUrl = `https://mock-bucket.oss-cn-hangzhou.aliyuncs.com/${objectKey}`;

    return {
      uploadUrl,
      objectKey,
      securityToken: `mock-security-token-${timestamp}`,
      accessKeyId: `mock-access-key-id-${randomStr}`,
      accessKeySecret: `mock-access-key-secret-${randomStr}`,
      expiration: 900, // 15分钟
    };
  }

  private getExpirationTime(): string {
    const date = new Date();
    date.setMinutes(date.getMinutes() + 15); // 15分钟后过期
    return date.toISOString();
  }
}
