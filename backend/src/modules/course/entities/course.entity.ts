import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { CoachProfile } from '../../coach/entities/coach-profile.entity';

export enum CourseStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ARCHIVED = 'archived',
}

export enum CourseLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
}

@Entity('courses')
export class Course {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'coach_id' })
  coachId: string;

  @ManyToOne(() => CoachProfile)
  @JoinColumn({ name: 'coach_id' })
  coach: CoachProfile;

  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'int', name: 'duration_minutes' })
  durationMinutes: number;

  @Column({
    type: 'enum',
    enum: CourseLevel,
    default: CourseLevel.BEGINNER,
  })
  level: CourseLevel;

  @Column({ type: 'json', nullable: true })
  tags: string[];

  @Column({ nullable: true, name: 'cover_image' })
  coverImage: string;

  @Column({ type: 'json', nullable: true })
  images: string[];

  @Column({ type: 'json', nullable: true })
  videos: string[];

  @Column({ type: 'int', default: 1, name: 'max_students' })
  maxStudents: number;

  @Column({ type: 'int', default: 0, name: 'enrolled_count' })
  enrolledCount: number;

  @Column({
    type: 'enum',
    enum: CourseStatus,
    default: CourseStatus.DRAFT,
  })
  status: CourseStatus;

  @Column({ type: 'boolean', default: true, name: 'is_online' })
  isOnline: boolean;

  @Column({ nullable: true })
  location: string;

  @Column({ type: 'text', nullable: true })
  requirements: string;

  @Column({ type: 'text', nullable: true })
  objectives: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // 关联关系将在后续添加
  // @OneToMany(() => Order, order => order.course)
  // orders: Order[];

  // @OneToMany(() => Review, review => review.course)
  // reviews: Review[];
}
