"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const auth_module_1 = require("./auth/auth.module");
const dashboard_module_1 = require("./dashboard/dashboard.module");
const members_module_1 = require("./members/members.module");
const trainers_module_1 = require("./trainers/trainers.module");
const fees_module_1 = require("./fees/fees.module");
const products_module_1 = require("./products/products.module");
const reports_module_1 = require("./reports/reports.module");
const core_module_1 = require("./core/core.module");
const typeorm_2 = require("typeorm");
const gym_entity_1 = require("./core/entities/gym.entity");
const user_entity_1 = require("./auth/entities/user.entity");
let AppModule = class AppModule {
    gymRepo;
    userRepo;
    constructor(gymRepo, userRepo) {
        this.gymRepo = gymRepo;
        this.userRepo = userRepo;
    }
    async onModuleInit() {
        const defaultGym = await this.gymRepo.findOne({ where: { id: 1 } });
        if (!defaultGym) {
            await this.gymRepo.save({
                id: 1,
                name: 'Default Gym'
            });
            console.log('Seeded default gym with ID 1');
        }
        const defaultUser = await this.userRepo.findOne({ where: { username: 'nandakumarcb7@gmail.com' } });
        if (!defaultUser) {
            const user = new user_entity_1.User();
            user.username = 'nandakumarcb7@gmail.com';
            user.password = 'password123';
            user.gymId = 1;
            await this.userRepo.save(user);
            console.log('Seeded default admin user: nandakumarcb7@gmail.com');
        }
    }
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (configService) => {
                    const dbUrl = configService.get('DATABASE_URL');
                    return {
                        type: 'postgres',
                        ...(dbUrl ? { url: dbUrl } : {
                            host: configService.get('DB_HOST', 'localhost'),
                            port: configService.get('DB_PORT', 5432),
                            username: configService.get('DB_USER', 'postgres'),
                            password: configService.get('DB_PASS', 'admin123'),
                            database: configService.get('DB_NAME', 'gym_db'),
                        }),
                        ssl: dbUrl ? { rejectUnauthorized: false } : undefined,
                        autoLoadEntities: true,
                        synchronize: true,
                    };
                },
            }),
            auth_module_1.AuthModule,
            dashboard_module_1.DashboardModule,
            members_module_1.MembersModule,
            trainers_module_1.TrainersModule,
            fees_module_1.FeesModule,
            products_module_1.ProductsModule,
            reports_module_1.ReportsModule,
            core_module_1.CoreModule,
            typeorm_1.TypeOrmModule.forFeature([user_entity_1.User, gym_entity_1.Gym])
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService],
    }),
    __param(0, (0, typeorm_1.InjectRepository)(gym_entity_1.Gym)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], AppModule);
//# sourceMappingURL=app.module.js.map