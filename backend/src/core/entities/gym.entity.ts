import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { User } from '../../auth/entities/user.entity';
import { Member } from '../../members/entities/member.entity';
import { Trainer } from '../../trainers/entities/trainer.entity';
import { Payment } from '../../fees/entities/payment.entity';
import { Product } from '../../products/entities/product.entity';
import { Attendance } from '../../attendance/entities/attendance.entity';

@Entity('gyms')
export class Gym {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @OneToMany(() => User, (user) => user.gym)
  users: User[];

  @OneToMany(() => Member, (member) => member.gym)
  members: Member[];

  @OneToMany(() => Trainer, (trainer) => trainer.gym)
  trainers: Trainer[];

  @OneToMany(() => Payment, (payment) => payment.gym)
  payments: Payment[];

  @OneToMany(() => Product, (product) => product.gym)
  products: Product[];

  @OneToMany(() => Attendance, (attendance) => attendance.gym)
  attendances: Attendance[];
}
