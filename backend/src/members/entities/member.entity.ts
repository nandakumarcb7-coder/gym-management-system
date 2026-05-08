import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Gym } from '../../core/entities/gym.entity';
import { Payment } from '../../fees/entities/payment.entity';
import { Attendance } from '../../attendance/entities/attendance.entity';

@Entity('members')
export class Member {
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

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column()
  plan: string;

  @Column({ type: 'date' })
  joinDate: string;

  @Column({ type: 'date' })
  expiryDate: string;

  @Column({ default: 'Active' })
  status: string;

  @Column({ type: 'date', name: 'last_payment_date', nullable: true })
  lastPaymentDate: string;

  @Column({ type: 'date', name: 'next_due_date', nullable: true })
  nextDueDate: string;

  @Column({ name: 'gym_id' })
  gymId: number;

  @ManyToOne(() => Gym, (gym) => gym.members, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'gym_id' })
  gym: Gym;

  @OneToMany(() => Payment, (payment) => payment.member)
  payments: Payment[];

  @OneToMany(() => Attendance, (attendance) => attendance.member)
  attendances: Attendance[];
}
