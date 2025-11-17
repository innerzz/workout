import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateMyProfileDto } from './dto/update-my-profile.dto';
import { QueryUserDto } from './dto/query-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { UserRole } from './entities/user.entity';

/**
 * 用户控制器
 */
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  /**
   * 创建用户(仅管理员)
   */
  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  /**
   * 获取用户列表(支持分页和筛选)
   */
  @Get()
  @Roles(UserRole.ADMIN)
  findAll(@Query() queryDto: QueryUserDto) {
    return this.userService.findAll(queryDto);
  }

  /**
   * 获取当前登录用户信息
   */
  @Get('profile')
  getProfile(@CurrentUser() user: any) {
    return this.userService.findOne(user.userId);
  }

  /**
   * 获取指定用户信息
   */
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  /**
   * 更新当前用户信息
   * 使用UpdateMyProfileDto,严格隔离敏感字段(role, status, phone等)
   */
  @Patch('profile')
  updateProfile(
    @CurrentUser() user: any,
    @Body() updateMyProfileDto: UpdateMyProfileDto,
  ) {
    return this.userService.updateMyProfile(user.userId, updateMyProfileDto);
  }

  /**
   * 更新指定用户信息(仅管理员)
   */
  @Patch(':id')
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(id, updateUserDto);
  }

  /**
   * 删除用户(仅管理员)
   */
  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }
}
