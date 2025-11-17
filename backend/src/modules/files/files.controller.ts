import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { FilesService } from './files.service';
import { FilesSignRequestDto } from './dto/files-sign-request.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('M2-UGC')
@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Post('sign')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: '获取上传签名',
    description: 'SOP 4.1: 请求上传文件的临时签名，需在请求体中提供文件名与大小限制',
  })
  async generateSignedUrl(@Body() dto: FilesSignRequestDto) {
    const data = await this.filesService.generateSignedUrl(dto);
    return {
      code: 200,
      message: 'success',
      data,
      timestamp: new Date().toISOString(),
    };
  }
}
