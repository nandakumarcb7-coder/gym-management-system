import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    @InjectRepository(User) private userRepo: Repository<User>
  ) {}

  async login(loginDto: any) {
    // For now, if no users exist, allow the default admin
    const count = await this.userRepo.count();
    if (count === 0 && loginDto.email === 'admin@gym.com' && loginDto.password === 'password123') {
      const payload = { sub: '1', email: 'admin@gym.com', role: 'admin', gymId: 1 };
      return {
        success: true,
        data: {
          token: await this.jwtService.signAsync(payload),
          user: { name: 'Gym Admin', email: 'admin@gym.com' }
        },
        message: 'Login successful',
      };
    }

    const user = await this.userRepo.findOne({ where: { username: loginDto.email } });
    if (!user) throw new UnauthorizedException({ success: false, message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(loginDto.password, user.password);
    if (!isMatch) throw new UnauthorizedException({ success: false, message: 'Invalid credentials' });

    const payload = { sub: user.id.toString(), username: user.username, gymId: user.gymId };
    return {
      success: true,
      data: {
        token: await this.jwtService.signAsync(payload),
        user: { name: user.username, email: user.username }
      },
      message: 'Login successful',
    };
  }
}
