// src/manager/manager.entity.ts
import { Exclude } from 'class-transformer';
import {
  Entity,
  Column,
  PrimaryColumn,
  BeforeInsert,
  OneToMany,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { AgentEntity } from '../agent/agent.entity';
import { ManagerProfileEntity } from './manager-profile.entity';

@Entity('manager')
export class ManagerEntity {
  @PrimaryColumn()
  id: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  username: string;

  @Column({ type: 'varchar', length: 150 })
  fullName: string;

  @Column({ type: 'varchar', unique: true })
  email: string;

  @Exclude()
  @Column({ type: 'varchar' })
  password: string;

  @Column({ type: 'varchar', nullable: true })
  phone?: string;

  @Column({ type: 'varchar', nullable: true })
  region?: string;

  @Column({ default: true })
  isActive: boolean;
  saveddata: ManagerProfileEntity[];

  @BeforeInsert()
  generateId() {
    this.id = 'MGR-' + Date.now().toString();
  }

  @OneToMany(() => AgentEntity, (agent) => agent.manager, { cascade: true })
  agents: AgentEntity[];

  @OneToOne(() => ManagerProfileEntity, (profile) => profile.manager, {
    cascade: true,
  })
  @JoinColumn()
  profile?: ManagerProfileEntity;
}
