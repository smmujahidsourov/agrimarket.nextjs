import { ProductEntity } from 'src/product/product.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  OneToOne,
  JoinColumn,
  ManyToOne,
} from 'typeorm';
import { AgentImageEntity } from './agentImage.entity';
import { ManagerEntity } from 'src/manager/manager.entity';

export enum AgentStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

@Entity('agent')
export class AgentEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  fullName: string;

  // made nullable to avoid existing-rows sync issues
  @Column({ type: 'int', nullable: true })
  age?: number;

  // made nullable to avoid existing-rows sync issues
  @Column({ type: 'varchar', length: 200, nullable: true })
  address?: string;

  @Column({ type: 'varchar', length: 100 })
  email?: string;

  @Column({ type: 'varchar', length: 100 })
  password: string;

  @Column({ type: 'varchar', length: 15 })
  phone?: string;

  @Column({ nullable: true })
  experience?: string;

  @Column({ nullable: true })
  bio?: string;

  @Column({ type: 'varchar',nullable: true })
  nidNumber?: string;

  @Column({ type: 'enum', enum: AgentStatus, default: AgentStatus.ACTIVE })
  status?: AgentStatus;

  @Column({ default: false })
  isEmailVerified?: boolean;

  @Column({ type: 'varchar', nullable: true })
  verificationToken?: string | null;

  @Column({ nullable: true, type: 'timestamp' })
  verificationTokenExpiry?: Date | null;

  // One agent -> many products
  @OneToMany(() => ProductEntity, (product) => product.agent, { cascade: true })
  products?: ProductEntity[];

  @OneToOne(() => AgentImageEntity, (agentImage) => agentImage.agent, { cascade: true })
  @JoinColumn()
  agentImage?: AgentImageEntity;

  // Many agents -> one manager. This creates agent.managerId FK in the DB.
  @ManyToOne(() => ManagerEntity, (manager) => manager.agents, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  manager?: ManagerEntity;
  @Column({ type: 'varchar', nullable: true })
  managerId?: string;
}
