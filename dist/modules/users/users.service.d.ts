import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
export declare class UsersService {
    private usersRepo;
    private readonly logger;
    constructor(usersRepo: Repository<User>);
    findByEmail(email: string): Promise<User>;
    findById(id: string): Promise<User>;
    findByEmployeeId(employeeId: string): Promise<User>;
    upsertFromEmployeeEvent(payload: {
        employee_id: string;
        email: string;
        role?: string;
    }): Promise<User>;
    deactivateByEmployeeId(employeeId: string): Promise<User>;
}
