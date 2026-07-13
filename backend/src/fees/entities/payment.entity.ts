import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Gym } from '../../core/entities/gym.entity';
import { Member } from '../../members/entities/member.entity';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column()
  method: string;

  @Column({ type: 'date' })
  date: string;

  @Column({ type: 'date', name: 'next_due_date', nullable: true })
  nextDueDate: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'expected_amount', nullable: true })
  expectedAmount: number;

  @Column({ default: 'Paid' })
  status: string; // Paid, Pending

  @Column({ default: 'Membership' })
  type: string; // Membership, Registration

  @Column({ name: 'member_id' })
  memberId: number;

  @ManyToOne(() => Member, (member) => member.payments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'member_id' })
  member: Member;

  @Column({ name: 'gym_id' })
  gymId: number;

  @ManyToOne(() => Gym, (gym) => gym.payments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'gym_id' })
  gym: Gym;
}
