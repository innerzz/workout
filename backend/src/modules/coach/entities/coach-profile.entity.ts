import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';

@Entity('coach_profiles')
export class CoachProfile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @OneToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  // 真实姓名 (来自 CoachApplication)
  @Column({ name: 'real_name', length: 50 })
  realName: string;

  // 个人简介 (来自 CoachApplication)
  @Column({ type: 'text' })
  bio: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'jsonb', nullable: true })
  certifications: string[];

  @Column({ type: 'jsonb', nullable: true })
  specialties: string[];

  @Column({ type: 'int', default: 0, name: 'years_of_experience' })
  yearsOfExperience: number;

  @Column({ type: 'jsonb', nullable: true })
  photos: string[];

  @Column({ name: 'area_code', nullable: true, length: 6 })
  areaCode: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  // M3 LBS 地理位置字段 (简化版: lat/lng)
  // 注意: 使用 decimal 类型存储经纬度,精度足够支持 LBS 查询
  // 未来可升级为 PostGIS geography 类型以支持更高级的空间查询
  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  latitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  longitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, name: 'hourly_rate' })
  hourlyRate: number;

  @Column({ type: 'json', nullable: true, name: 'available_hours' })
  availableHours: object;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0, name: 'average_rating' })
  averageRating: number;

  @Column({ type: 'int', default: 0, name: 'total_reviews' })
  totalReviews: number;

  @Column({ type: 'int', default: 0, name: 'total_students' })
  totalStudents: number;

  @Column({ type: 'boolean', default: false, name: 'is_verified' })
  isVerified: boolean;

  @Column({ type: 'boolean', default: true, name: 'is_accepting_students' })
  isAcceptingStudents: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // 关联关系将在后续添加
  // @OneToMany(() => Course, course => course.coach)
  // courses: Course[];
}
