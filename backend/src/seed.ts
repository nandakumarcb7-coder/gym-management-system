import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { getDataSourceToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Member } from './members/entities/member.entity';
import { Payment } from './fees/entities/payment.entity';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get<DataSource>(getDataSourceToken());

  const memberRepo = dataSource.getRepository(Member);
  const paymentRepo = dataSource.getRepository(Payment);

  console.log('Starting seeder...');

  // 1. Create Active Member (Paid on time)
  const member1 = memberRepo.create({
    name: 'John Doe',
    gender: 'Male',
    age: 28,
    phone: '9876543210',
    email: 'john@example.com',
    address: '123 Gym Street',
    plan: 'Monthly',
    joinDate: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    expiryDate: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString().split('T')[0],
    status: 'Active',
    lastPaymentDate: new Date().toISOString().split('T')[0],
    nextDueDate: new Date(new Date().setDate(new Date().getDate() + 28)).toISOString().split('T')[0],
    gymId: 1
  });

  // 2. Create Overdue Member (Due member)
  const overdueDate = new Date();
  overdueDate.setDate(overdueDate.getDate() - 40); // missed payment 40 days ago

  const member2 = memberRepo.create({
    name: 'Jane Smith',
    gender: 'Female',
    age: 32,
    phone: '8765432109',
    email: 'jane@example.com',
    address: '456 Fitness Ave',
    plan: 'Quarterly',
    joinDate: new Date(overdueDate.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    expiryDate: overdueDate.toISOString().split('T')[0],
    status: 'Active',
    lastPaymentDate: new Date(overdueDate.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    nextDueDate: overdueDate.toISOString().split('T')[0],
    gymId: 1
  });

  await memberRepo.save([member1, member2]);
  console.log('Members seeded.');

  // 3. Create Payments
  // Payment for John Doe
  const payment1 = paymentRepo.create({
    amount: 1000,
    method: 'Credit Card',
    date: new Date().toISOString().split('T')[0],
    nextDueDate: member1.nextDueDate,
    status: 'Paid',
    memberId: member1.id,
    gymId: 1
  });

  // Past Payment for Jane Smith
  const payment2 = paymentRepo.create({
    amount: 2500,
    method: 'Cash',
    date: new Date(overdueDate.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    nextDueDate: member2.nextDueDate,
    status: 'Paid',
    memberId: member2.id,
    gymId: 1
  });

  await paymentRepo.save([payment1, payment2]);
  console.log('Payments seeded.');

  await app.close();
  console.log('Seeding completed successfully.');
}

bootstrap().catch(err => {
  console.error('Seeding failed', err);
  process.exit(1);
});
