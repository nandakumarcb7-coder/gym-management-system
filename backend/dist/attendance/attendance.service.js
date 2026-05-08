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
exports.AttendanceService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const attendance_entity_1 = require("./entities/attendance.entity");
let AttendanceService = class AttendanceService {
    attendanceRepo;
    DEFAULT_GYM_ID = 1;
    constructor(attendanceRepo) {
        this.attendanceRepo = attendanceRepo;
    }
    async findAll() {
        try {
            const attendance = await this.attendanceRepo.find({
                where: { gymId: this.DEFAULT_GYM_ID },
                relations: ['member']
            });
            return { success: true, data: attendance };
        }
        catch (error) {
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to fetch attendance records' });
        }
    }
    async findOne(id) {
        try {
            const record = await this.attendanceRepo.findOne({
                where: { id: parseInt(id), gymId: this.DEFAULT_GYM_ID },
                relations: ['member']
            });
            if (!record)
                throw new common_1.NotFoundException({ success: false, message: 'Attendance record not found' });
            return { success: true, data: record };
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException)
                throw error;
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to fetch attendance record' });
        }
    }
    async create(createAttendanceDto) {
        try {
            const record = this.attendanceRepo.create({
                ...createAttendanceDto,
                gymId: this.DEFAULT_GYM_ID,
            });
            const savedRecord = await this.attendanceRepo.save(record);
            return { success: true, data: savedRecord, message: 'Attendance recorded successfully' };
        }
        catch (error) {
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to record attendance' });
        }
    }
    async update(id, updateAttendanceDto) {
        try {
            const record = await this.attendanceRepo.findOne({ where: { id: parseInt(id), gymId: this.DEFAULT_GYM_ID } });
            if (!record)
                throw new common_1.NotFoundException({ success: false, message: 'Attendance record not found' });
            await this.attendanceRepo.update(parseInt(id), updateAttendanceDto);
            const updatedRecord = await this.attendanceRepo.findOne({ where: { id: parseInt(id) } });
            return { success: true, data: updatedRecord, message: 'Attendance updated successfully' };
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException)
                throw error;
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to update attendance' });
        }
    }
    async remove(id) {
        try {
            const result = await this.attendanceRepo.delete({ id: parseInt(id), gymId: this.DEFAULT_GYM_ID });
            if (result.affected === 0)
                throw new common_1.NotFoundException({ success: false, message: 'Attendance record not found' });
            return { success: true, message: 'Attendance record deleted successfully' };
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException)
                throw error;
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to delete attendance record' });
        }
    }
};
exports.AttendanceService = AttendanceService;
exports.AttendanceService = AttendanceService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(attendance_entity_1.Attendance)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], AttendanceService);
//# sourceMappingURL=attendance.service.js.map