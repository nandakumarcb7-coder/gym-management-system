"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrainersModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const trainers_service_1 = require("./trainers.service");
const trainers_controller_1 = require("./trainers.controller");
const trainer_entity_1 = require("./entities/trainer.entity");
let TrainersModule = class TrainersModule {
};
exports.TrainersModule = TrainersModule;
exports.TrainersModule = TrainersModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([trainer_entity_1.Trainer])],
        providers: [trainers_service_1.TrainersService],
        controllers: [trainers_controller_1.TrainersController],
        exports: [trainers_service_1.TrainersService]
    })
], TrainersModule);
//# sourceMappingURL=trainers.module.js.map