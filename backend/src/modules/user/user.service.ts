import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateMyProfileDto } from './dto/update-my-profile.dto';
import { QueryUserDto } from './dto/query-user.dto';
import {
  PaginationUtil,
  PaginationResult,
} from '../../common/utils/pagination.util';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  /**
   * 创建用户
   */
  async create(createUserDto: CreateUserDto): Promise<User> {
    // 检查手机号是否已存在
    const existingUser = await this.findByPhone(createUserDto.phone);
    if (existingUser) {
      throw new ConflictException('该手机号已被注册');
    }

    // 检查邮箱是否已存在
    if (createUserDto.email) {
      const existingEmail = await this.findByEmail(createUserDto.email);
      if (existingEmail) {
        throw new ConflictException('该邮箱已被注册');
      }
    }

    // 加密密码
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(createUserDto.password, salt);

    const user = this.userRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });

    return await this.userRepository.save(user);
  }

  /**
   * 获取用户列表(支持分页和筛选)
   */
  async findAll(queryDto: QueryUserDto): Promise<PaginationResult<User>> {
    const { page = 1, limit = 10, keyword, role, status, gender, areaCode } = queryDto;

    const queryBuilder = this.userRepository.createQueryBuilder('user');

    // 关键词搜索(昵称、真实姓名、手机号、邮箱)
    if (keyword) {
      queryBuilder.where(
        '(user.nickname LIKE :keyword OR user.realName LIKE :keyword OR user.phone LIKE :keyword OR user.email LIKE :keyword)',
        { keyword: `%${keyword}%` },
      );
    }

    // 角色筛选
    if (role) {
      queryBuilder.andWhere('user.role = :role', { role });
    }

    // 状态筛选
    if (status) {
      queryBuilder.andWhere('user.status = :status', { status });
    }

    // 性别筛选
    if (gender) {
      queryBuilder.andWhere('user.gender = :gender', { gender });
    }

    // 行政区划筛选
    if (areaCode) {
      queryBuilder.andWhere('user.areaCode = :areaCode', { areaCode });
    }

    // 排序
    queryBuilder.orderBy('user.createdAt', 'DESC');

    // 分页
    const skip = PaginationUtil.getSkip(page, limit);
    queryBuilder.skip(skip).take(limit);

    // 执行查询
    const [data, total] = await queryBuilder.getManyAndCount();

    return PaginationUtil.buildPaginationResult(data, total, page, limit);
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`用户 #${id} 未找到`);
    }
    return user;
  }

  async findByPhone(phone: string): Promise<User | null> {
    return await this.userRepository.findOne({ where: { phone } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOne({ where: { email } });
  }

  async findByWechatOpenId(wechatOpenId: string): Promise<User | null> {
    return await this.userRepository.findOne({ where: { wechatOpenId } });
  }

  /**
   * 用户更新自己的资料
   * 使用UpdateMyProfileDto,严格隔离敏感字段
   */
  async updateMyProfile(
    id: string,
    updateMyProfileDto: UpdateMyProfileDto,
  ): Promise<User> {
    const user = await this.findOne(id);

    // 检查邮箱是否已被其他用户使用
    if (updateMyProfileDto.email && updateMyProfileDto.email !== user.email) {
      const existingEmail = await this.findByEmail(updateMyProfileDto.email);
      if (existingEmail && existingEmail.id !== id) {
        throw new ConflictException('该邮箱已被其他用户使用');
      }
    }

    // 仅更新允许的字段(不包含role, status, phone等敏感字段)
    Object.assign(user, updateMyProfileDto);
    return await this.userRepository.save(user);
  }

  /**
   * 管理员更新用户信息
   * 使用UpdateUserDto,允许修改敏感字段
   */
  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);

    // 检查邮箱是否已被其他用户使用
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingEmail = await this.findByEmail(updateUserDto.email);
      if (existingEmail && existingEmail.id !== id) {
        throw new ConflictException('该邮箱已被其他用户使用');
      }
    }

    // 如果更新密码,进行加密
    if (updateUserDto.password) {
      const salt = await bcrypt.genSalt(10);
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, salt);
    }

    Object.assign(user, updateUserDto);
    return await this.userRepository.save(user);
  }

  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    await this.userRepository.remove(user);
  }

  async validatePassword(user: User, password: string): Promise<boolean> {
    if (!user.password) {
      return false;
    }
    return await bcrypt.compare(password, user.password);
  }
}
