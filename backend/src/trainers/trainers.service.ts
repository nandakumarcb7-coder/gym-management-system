import { Injectable, NotFoundException, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Trainer } from './entities/trainer.entity';

@Injectable()
export class TrainersService {
  private readonly DEFAULT_GYM_ID = 1;

  constructor(
    @InjectRepository(Trainer)
    private readonly trainerRepo: Repository<Trainer>,
  ) {}

  async findAll() {
    try {
      const trainers = await this.trainerRepo.find({ where: { gymId: this.DEFAULT_GYM_ID } });
      return { success: true, data: trainers };
    } catch (error) {
      throw new InternalServerErrorException({ success: false, message: 'Failed to fetch trainers' });
    }
  }

  async findOne(id: number) {
    try {
      const trainer = await this.trainerRepo.findOne({ where: { id, gymId: this.DEFAULT_GYM_ID } });
      if (!trainer) throw new NotFoundException({ success: false, message: 'Trainer not found' });
      return { success: true, data: trainer };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException({ success: false, message: 'Failed to fetch trainer' });
    }
  }

  async create(createTrainerDto: Partial<Trainer>) {
    try {
      const { phone, email } = createTrainerDto;

      // Phone Validation
      if (!phone || !/^\d{10}$/.test(phone)) {
        throw new BadRequestException({ success: false, message: 'Phone number must be exactly 10 digits' });
      }

      // Email Validation
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new BadRequestException({ success: false, message: 'Enter a valid email address' });
      }

      const trainer = this.trainerRepo.create({
        ...createTrainerDto,
        gymId: this.DEFAULT_GYM_ID,
      });
      const savedTrainer = await this.trainerRepo.save(trainer);
      return { success: true, data: savedTrainer, message: 'Trainer created successfully' };
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException({ success: false, message: 'Failed to create trainer' });
    }
  }

  async update(id: number, updateTrainerDto: Partial<Trainer>) {
    try {
      const trainer = await this.trainerRepo.findOne({ where: { id, gymId: this.DEFAULT_GYM_ID } });
      if (!trainer) throw new NotFoundException({ success: false, message: 'Trainer not found' });

      const { phone, email } = updateTrainerDto;

      // Phone Validation
      if (phone !== undefined) {
        if (!phone || !/^\d{10}$/.test(phone)) {
          throw new BadRequestException({ success: false, message: 'Phone number must be exactly 10 digits' });
        }
      }

      // Email Validation
      if (email !== undefined && email !== null && email !== '') {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          throw new BadRequestException({ success: false, message: 'Enter a valid email address' });
        }
      }

      await this.trainerRepo.update(id, updateTrainerDto);
      const updatedTrainer = await this.trainerRepo.findOne({ where: { id } });
      return { success: true, data: updatedTrainer, message: 'Trainer updated successfully' };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException({ success: false, message: 'Failed to update trainer' });
    }
  }

  async remove(id: number) {
    try {
      const result = await this.trainerRepo.delete({ id, gymId: this.DEFAULT_GYM_ID });
      if (result.affected === 0) throw new NotFoundException({ success: false, message: 'Trainer not found' });
      return { success: true, message: 'Trainer deleted successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException({ success: false, message: 'Failed to delete trainer' });
    }
  }
}
