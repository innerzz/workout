import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';

@Entity('posts')
@Index('idx_posts_location', ['latitude', 'longitude'])
@Index('idx_posts_created_at', ['createdAt'])
export class Post {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'uuid',
    name: 'authorId',
  })
  authorId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'authorId' })
  author: User;

  @Column({
    type: 'text',
  })
  text: string;

  @Column({
    type: 'jsonb',
    default: [],
  })
  attachments: Array<{
    type: 'image' | 'video';
    url: string;
    key?: string;
  }>;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 7,
    nullable: true,
  })
  latitude: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 7,
    nullable: true,
  })
  longitude: number;

  @Column({
    type: 'integer',
    default: 0,
  })
  likeCount: number;

  @Column({
    type: 'integer',
    default: 0,
  })
  commentCount: number;

  @Column({
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  areaCode: string;

  @Column({
    type: 'boolean',
    default: true,
  })
  isPublic: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
