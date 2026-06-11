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
exports.TrainersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const trainer_entity_1 = require("./entities/trainer.entity");
let TrainersService = class TrainersService {
    trainerRepo;
    DEFAULT_GYM_ID = 1;
    constructor(trainerRepo) {
        this.trainerRepo = trainerRepo;
    }
    async findAll() {
        try {
            const trainers = await this.trainerRepo.find({ where: { gymId: this.DEFAULT_GYM_ID } });
            return { success: true, data: trainers };
        }
        catch (error) {
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to fetch trainers' });
        }
    }
    async findOne(id) {
        try {
            const trainer = await this.trainerRepo.findOne({ where: { id, gymId: this.DEFAULT_GYM_ID } });
            if (!trainer)
                throw new common_1.NotFoundException({ success: false, message: 'Trainer not found' });
            return { success: true, data: trainer };
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException)
                throw error;
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to fetch trainer' });
        }
    }
    async create(createTrainerDto) {
        try {
            const { phone, email } = createTrainerDto;
            if (!phone || !/^\d{10}$/.test(phone)) {
                throw new common_1.BadRequestException({ success: false, message: 'Phone number must be exactly 10 digits' });
            }
            if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                throw new common_1.BadRequestException({ success: false, message: 'Enter a valid email address' });
            }
            const trainer = this.trainerRepo.create({
                ...createTrainerDto,
                gymId: this.DEFAULT_GYM_ID,
            });
            const savedTrainer = await this.trainerRepo.save(trainer);
            return { success: true, data: savedTrainer, message: 'Trainer created successfully' };
        }
        catch (error) {
            if (error instanceof common_1.BadRequestException)
                throw error;
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to create trainer' });
        }
    }
    async update(id, updateTrainerDto) {
        try {
            const trainer = await this.trainerRepo.findOne({ where: { id, gymId: this.DEFAULT_GYM_ID } });
            if (!trainer)
                throw new common_1.NotFoundException({ success: false, message: 'Trainer not found' });
            const { phone, email } = updateTrainerDto;
            if (phone !== undefined) {
                if (!phone || !/^\d{10}$/.test(phone)) {
                    throw new common_1.BadRequestException({ success: false, message: 'Phone number must be exactly 10 digits' });
                }
            }
            if (email !== undefined && email !== null && email !== '') {
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                    throw new common_1.BadRequestException({ success: false, message: 'Enter a valid email address' });
                }
            }
            await this.trainerRepo.update(id, updateTrainerDto);
            const updatedTrainer = await this.trainerRepo.findOne({ where: { id } });
            return { success: true, data: updatedTrainer, message: 'Trainer updated successfully' };
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException || error instanceof common_1.BadRequestException)
                throw error;
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to update trainer' });
        }
    }
    async remove(id) {
        try {
            const result = await this.trainerRepo.delete({ id, gymId: this.DEFAULT_GYM_ID });
            if (result.affected === 0)
                throw new common_1.NotFoundException({ success: false, message: 'Trainer not found' });
            return { success: true, message: 'Trainer deleted successfully' };
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException)
                throw error;
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to delete trainer' });
        }
    }
};
exports.TrainersService = TrainersService;
exports.TrainersService = TrainersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(trainer_entity_1.Trainer)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], TrainersService);
//# sourceMappingURL=trainers.service.js.map