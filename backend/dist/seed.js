"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const typeorm_1 = require("@nestjs/typeorm");
const member_entity_1 = require("./members/entities/member.entity");
const payment_entity_1 = require("./fees/entities/payment.entity");
async function bootstrap() {
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule);
    const dataSource = app.get((0, typeorm_1.getDataSourceToken)());
    const memberRepo = dataSource.getRepository(member_entity_1.Member);
    const paymentRepo = dataSource.getRepository(payment_entity_1.Payment);
    console.log('Starting seeder...');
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
    const overdueDate = new Date();
    overdueDate.setDate(overdueDate.getDate() - 40);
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
    const payment1 = paymentRepo.create({
        amount: 1000,
        method: 'Credit Card',
        date: new Date().toISOString().split('T')[0],
        nextDueDate: member1.nextDueDate,
        status: 'Paid',
        memberId: member1.id,
        gymId: 1
    });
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
//# sourceMappingURL=seed.js.map