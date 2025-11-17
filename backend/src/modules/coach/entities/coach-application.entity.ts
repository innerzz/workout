import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';

/**
 * YÃ3÷¶
 */
export enum CoachApplicationStatus {
  PENDING = 'pending', // …¡8
  APPROVED = 'approved', // òÇ
  REJECTED = 'rejected', // òÒÝ
}

/**
 * M1 YÃ3÷žS
 * (73÷:YÃ„°U
 */
@Entity('coach_applications')
export class CoachApplication {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // 3÷º (.sT User)
  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  // žÓ
  @Column({ name: 'real_name', length: 50 })
  realName: string;

  // *º€Ë
  @Column({ type: 'text' })
  bio: string;

  // D(ÁfgG (JSON pÄ, X¨ OSS URLs)
  @Column({ type: 'jsonb', nullable: true })
  certifications: string[];

  // ¡8¶
  @Column({
    type: 'enum',
    enum: CoachApplicationStatus,
    default: CoachApplicationStatus.PENDING,
  })
  status: CoachApplicationStatus;

  // ÒÝŸà (ÅS status = rejected ö	<)
  @Column({ name: 'reject_reason', type: 'text', nullable: true })
  rejectReason: string;

  // ¡8º (¡X User ID)
  @Column({ name: 'reviewed_by', type: 'uuid', nullable: true })
  reviewedBy: string;

  // ¡8öô
  @Column({ name: 'reviewed_at', type: 'timestamp', nullable: true })
  reviewedAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
