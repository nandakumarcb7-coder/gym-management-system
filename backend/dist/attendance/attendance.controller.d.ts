import { AttendanceService } from './attendance.service';
export declare class AttendanceController {
    private readonly attendanceService;
    constructor(attendanceService: AttendanceService);
    create(createAttendanceDto: any): Promise<{
        success: boolean;
        data: import("./entities/attendance.entity").Attendance;
        message: string;
    }>;
    findAll(): Promise<{
        success: boolean;
        data: import("./entities/attendance.entity").Attendance[];
    }>;
    findOne(id: string): Promise<{
        success: boolean;
        data: import("./entities/attendance.entity").Attendance;
    }>;
    update(id: string, updateAttendanceDto: any): Promise<{
        success: boolean;
        data: import("./entities/attendance.entity").Attendance | null;
        message: string;
    }>;
    remove(id: string): Promise<{
        success: boolean;
        message: string;
    }>;
}
