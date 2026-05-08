import { Repository } from 'typeorm';
import { Attendance } from './entities/attendance.entity';
export declare class AttendanceService {
    private readonly attendanceRepo;
    private readonly DEFAULT_GYM_ID;
    constructor(attendanceRepo: Repository<Attendance>);
    findAll(): Promise<{
        success: boolean;
        data: Attendance[];
    }>;
    findOne(id: string): Promise<{
        success: boolean;
        data: Attendance;
    }>;
    create(createAttendanceDto: Partial<Attendance>): Promise<{
        success: boolean;
        data: Attendance;
        message: string;
    }>;
    update(id: string, updateAttendanceDto: Partial<Attendance>): Promise<{
        success: boolean;
        data: Attendance | null;
        message: string;
    }>;
    remove(id: string): Promise<{
        success: boolean;
        message: string;
    }>;
}
