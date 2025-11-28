import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);
  constructor(
      @InjectRepository(User) private usersRepo: Repository<User>,
    ) {}

  async findByEmail(email: string) {
    const byRepo = await this.usersRepo.findOne({ where: { email } });
    if (byRepo) return byRepo;
    
    return null;
  }

   async findAdminByEmail(email: string) {
    const byRepo = await this.usersRepo.findOne({ where: { email, role: 'ADMIN' } });
    if (byRepo) return byRepo;
    
    return null;
  }

  async upsertFromEmployeeEvent(payload: { id: string; email: string; role?: string;  password_hash: string; active: boolean; }) {
    const { id, email, role, password_hash, active } = payload;
    let user = await this.findByEmployeeId(id);
    if (!user) {
      user = this.usersRepo.create({ employee_id : id, email, role, password_hash, active });
      return this.usersRepo.save(user);
    }
    user.password_hash = password_hash;
    if (role) user.role = role as any;
    return this.usersRepo.save(user);
  }

  async deactivateByEmployeeId(id: string) {
    const user = await this.findByEmployeeId(id);
    if (!user) return null;
    user.active = false;
    return this.usersRepo.save(user);
  }

  async findByEmployeeId(employeeId: string) {
    return this.usersRepo.findOne({ where: { employee_id: employeeId } });
  }
}
