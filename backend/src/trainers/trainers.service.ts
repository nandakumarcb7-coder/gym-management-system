import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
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
      const trainer = this.trainerRepo.create({
        ...createTrainerDto,
        gymId: this.DEFAULT_GYM_ID,
      });
      const savedTrainer = await this.trainerRepo.save(trainer);
      return { success: true, data: savedTrainer, message: 'Trainer created successfully' };
    } catch (error) {
      throw new InternalServerErrorException({ success: false, message: 'Failed to create trainer' });
    }
  }

  async update(id: number, updateTrainerDto: Partial<Trainer>) {
    try {
      const trainer = await this.trainerRepo.findOne({ where: { id, gymId: this.DEFAULT_GYM_ID } });
      if (!trainer) throw new NotFoundException({ success: false, message: 'Trainer not found' });

      await this.trainerRepo.update(id, updateTrainerDto);
      const updatedTrainer = await this.trainerRepo.findOne({ where: { id } });
      return { success: true, data: updatedTrainer, message: 'Trainer updated successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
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
