import { Entity, Column, PrimaryGeneratedColumn, OneToOne } from 'typeorm';
import { ManagerEntity } from './manager.entity';

@Entity('manager_profile')
export class ManagerProfileEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  fullName: string;

  @Column({ nullable: true })
  region: string;

  @Column({ nullable: true })
  phone: string;

  @OneToOne(() => ManagerEntity, (manager) => manager.profile)
  manager: ManagerEntity;
}
