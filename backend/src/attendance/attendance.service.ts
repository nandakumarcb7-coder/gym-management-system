import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Attendance } from './entities/attendance.entity';

@Injectable()
export class AttendanceService {
  private readonly DEFAULT_GYM_ID = 1;

  constructor(
    @InjectRepository(Attendance)
    private readonly attendanceRepo: Repository<Attendance>,
  ) {}

  async findAll() {
    try {
      const attendance = await this.attendanceRepo.find({ 
        where: { gymId: this.DEFAULT_GYM_ID },
        relations: ['member']
      });
      return { success: true, data: attendance };
    } catch (error) {
      throw new InternalServerErrorException({ success: false, message: 'Failed to fetch attendance records' });
    }
  }

  async findOne(id: string) {
    try {
      const record = await this.attendanceRepo.findOne({ 
        where: { id: parseInt(id), gymId: this.DEFAULT_GYM_ID },
        relations: ['member']
      });
      if (!record) throw new NotFoundException({ success: false, message: 'Attendance record not found' });
      return { success: true, data: record };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException({ success: false, message: 'Failed to fetch attendance record' });
    }
  }

  async create(createAttendanceDto: Partial<Attendance>) {
    try {
      const record = this.attendanceRepo.create({
        ...createAttendanceDto,
        gymId: this.DEFAULT_GYM_ID,
      });
      const savedRecord = await this.attendanceRepo.save(record);
      return { success: true, data: savedRecord, message: 'Attendance recorded successfully' };
    } catch (error) {
      throw new InternalServerErrorException({ success: false, message: 'Failed to record attendance' });
    }
  }

  async update(id: string, updateAttendanceDto: Partial<Attendance>) {
    try {
      const record = await this.attendanceRepo.findOne({ where: { id: parseInt(id), gymId: this.DEFAULT_GYM_ID } });
      if (!record) throw new NotFoundException({ success: false, message: 'Attendance record not found' });

      await this.attendanceRepo.update(parseInt(id), updateAttendanceDto);
      const updatedRecord = await this.attendanceRepo.findOne({ where: { id: parseInt(id) } });
      return { success: true, data: updatedRecord, message: 'Attendance updated successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException({ success: false, message: 'Failed to update attendance' });
    }
  }

  async remove(id: string) {
    try {
      const result = await this.attendanceRepo.delete({ id: parseInt(id), gymId: this.DEFAULT_GYM_ID });
      if (result.affected === 0) throw new NotFoundException({ success: false, message: 'Attendance record not found' });
      return { success: true, message: 'Attendance record deleted successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException({ success: false, message: 'Failed to delete attendance record' });
    }
  }
}
