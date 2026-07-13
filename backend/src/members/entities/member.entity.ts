import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany, CreateDateColumn } from 'typeorm';
import { Gym } from '../../core/entities/gym.entity';
import { Payment } from '../../fees/entities/payment.entity';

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

  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'monthly_amount', nullable: true })
  monthlyAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'registration_fee', nullable: true })
  registrationFee: number;

  @Column({ type: 'date', name: 'next_due_date', nullable: true })
  nextDueDate: string;

  @Column({ name: 'gym_id' })
  gymId: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => Gym, (gym) => gym.members, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'gym_id' })
  gym: Gym;

  @OneToMany(() => Payment, (payment) => payment.member)
  payments: Payment[];
}
