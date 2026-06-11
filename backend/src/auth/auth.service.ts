import { Injectable, UnauthorizedException, NotFoundException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';
import * as nodemailer from 'nodemailer';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  private transporter;

  constructor(
    private jwtService: JwtService,
    @InjectRepository(User) private userRepo: Repository<User>
  ) {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  async login(loginDto: any) {
    // For now, if no users exist, allow the default admin
    const count = await this.userRepo.count();
    if (count === 0 && loginDto.email === 'nandakumarcb7@gmail.com' && loginDto.password === 'password123') {
      const payload = { sub: '1', email: 'nandakumarcb7@gmail.com', role: 'admin', gymId: 1 };
      return {
        success: true,
        data: {
          token: await this.jwtService.signAsync(payload),
          user: { name: 'Gym Admin', email: 'nandakumarcb7@gmail.com' }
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

  async forgotPassword(email: string) {
    // If it's the default admin and there are no users in DB, we can't easily reset, but let's assume real users exist.
    const user = await this.userRepo.findOne({ where: { username: email } });
    if (!user) {
      throw new NotFoundException({ success: false, message: 'User not found' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date();
    resetTokenExpiry.setMinutes(resetTokenExpiry.getMinutes() + 15);

    user.resetToken = resetToken;
    user.resetTokenExpiry = resetTokenExpiry;
    await this.userRepo.save(user);

    const resetLink = `http://localhost:3000/reset-password?token=${resetToken}`;

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Password Reset Request - Gym Management System',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Password Reset</h2>
          <p>You requested to reset your password. Click the button below to set a new password. This link will expire in 15 minutes.</p>
          <a href="${resetLink}" style="display: inline-block; padding: 10px 20px; background-color: #007bff; color: #fff; text-decoration: none; border-radius: 5px; margin-top: 20px;">Reset Password</a>
          <p style="margin-top: 30px; font-size: 12px; color: #777;">If you did not request this, please ignore this email.</p>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      return { success: true, message: 'Password reset link sent to your email' };
    } catch (error) {
      throw new BadRequestException({ success: false, message: 'Failed to send reset email' });
    }
  }

  async resetPassword(token: string, newPassword: string) {
    const user = await this.userRepo.findOne({
      where: {
        resetToken: token,
        resetTokenExpiry: MoreThan(new Date()),
      },
    });

    if (!user) {
      throw new BadRequestException({ success: false, message: 'Invalid or expired reset token' });
    }

    user.password = newPassword;
    user.resetToken = null;
    user.resetTokenExpiry = null;
    await this.userRepo.save(user);

    return { success: true, message: 'Password reset successfully' };
  }
}
