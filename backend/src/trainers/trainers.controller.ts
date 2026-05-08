import { Controller, Get, Post, Body, Put, Param, Delete, UseGuards } from '@nestjs/common';
import { TrainersService } from './trainers.service';
import { Trainer } from './entities/trainer.entity';
import { AuthGuard } from '../auth/auth.guard';

@UseGuards(AuthGuard)
@Controller('trainers')
export class TrainersController {
  constructor(private readonly trainersService: TrainersService) {}

  @Get()
  findAll() {
    return this.trainersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.trainersService.findOne(+id);
  }

  @Post()
  create(@Body() createTrainerDto: Partial<Trainer>) {
    return this.trainersService.create(createTrainerDto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateTrainerDto: Partial<Trainer>) {
    return this.trainersService.update(+id, updateTrainerDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.trainersService.remove(+id);
  }
}
