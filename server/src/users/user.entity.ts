import { ApiProperty } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export type UserRole = 'user' | 'admin';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Index({ unique: true })
  @Column({ length: 120 })
  email: string;

  @Exclude()
  @Column({ name: 'password_hash', length: 100 })
  passwordHash: string;

  @ApiProperty()
  @Column({ length: 60 })
  name: string;

  @Column({ type: 'varchar', length: 16, default: 'user' })
  role: UserRole;

  /** 每次登出递增，用于使旧的 refresh token 失效 */
  @Column({ name: 'token_version', type: 'int', default: 0 })
  tokenVersion: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

export type PublicUser = Pick<User, 'id' | 'email' | 'name' | 'role' | 'createdAt'>;
