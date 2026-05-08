import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, InjectRepository } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { MembersModule } from './members/members.module';
import { TrainersModule } from './trainers/trainers.module';
import { FeesModule } from './fees/fees.module';
import { ProductsModule } from './products/products.module';
import { AttendanceModule } from './attendance/attendance.module';
import { CoreModule } from './core/core.module';
import { Repository } from 'typeorm';
import { Gym } from './core/entities/gym.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get<string>('DB_USER', 'postgres'),
        password: configService.get<string>('DB_PASS', 'newpassword123'),
        database: configService.get<string>('DB_NAME', 'gymdb'),
        autoLoadEntities: true,
        synchronize: true, // Auto-create tables (dev only)
      }),
    }),
    AuthModule, 
    DashboardModule, 
    MembersModule, 
    TrainersModule, 
    FeesModule, 
    ProductsModule, 
    AttendanceModule,
    CoreModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements OnModuleInit {
  constructor(
    @InjectRepository(Gym)
    private readonly gymRepo: Repository<Gym>
  ) {}

  async onModuleInit() {
    const defaultGym = await this.gymRepo.findOne({ where: { id: 1 } });
    if (!defaultGym) {
      await this.gymRepo.save({
        id: 1,
        name: 'Default Gym'
      });
      console.log('Seeded default gym with ID 1');
    }
  }
}
