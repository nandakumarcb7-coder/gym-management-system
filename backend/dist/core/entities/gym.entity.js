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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Gym = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../auth/entities/user.entity");
const member_entity_1 = require("../../members/entities/member.entity");
const trainer_entity_1 = require("../../trainers/entities/trainer.entity");
const payment_entity_1 = require("../../fees/entities/payment.entity");
const product_entity_1 = require("../../products/entities/product.entity");
const attendance_entity_1 = require("../../attendance/entities/attendance.entity");
let Gym = class Gym {
    id;
    name;
    users;
    members;
    trainers;
    payments;
    products;
    attendances;
};
exports.Gym = Gym;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Gym.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Gym.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => user_entity_1.User, (user) => user.gym),
    __metadata("design:type", Array)
], Gym.prototype, "users", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => member_entity_1.Member, (member) => member.gym),
    __metadata("design:type", Array)
], Gym.prototype, "members", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => trainer_entity_1.Trainer, (trainer) => trainer.gym),
    __metadata("design:type", Array)
], Gym.prototype, "trainers", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => payment_entity_1.Payment, (payment) => payment.gym),
    __metadata("design:type", Array)
], Gym.prototype, "payments", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => product_entity_1.Product, (product) => product.gym),
    __metadata("design:type", Array)
], Gym.prototype, "products", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => attendance_entity_1.Attendance, (attendance) => attendance.gym),
    __metadata("design:type", Array)
], Gym.prototype, "attendances", void 0);
exports.Gym = Gym = __decorate([
    (0, typeorm_1.Entity)('gyms')
], Gym);
//# sourceMappingURL=gym.entity.js.map