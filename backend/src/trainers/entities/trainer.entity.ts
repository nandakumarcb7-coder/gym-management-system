import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Gym } from '../../core/entities/gym.entity';

@Entity('trainers')
export class Trainer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  gender: string;

  @Column()
  age: number;

  @Column()
  phone: string;

  @Column({ nullable: true })
  email: string;

  @Column({ nullable: true })
  specialty: string;

  @Column({ name: 'profile_photo', nullable: true })
  profilePhoto: string;

  @Column({ default: 'Active' })
  status: string;

  @Column({ name: 'gym_id' })
  gymId: number;

  @ManyToOne(() => Gym, (gym) => gym.trainers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'gym_id' })
  gym: Gym;
}
