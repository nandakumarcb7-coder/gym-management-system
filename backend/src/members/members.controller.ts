import { Controller, Get, Post, Body, Put, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { MembersService } from './members.service';
import { Member } from './entities/member.entity';
import { AuthGuard } from '../auth/auth.guard';

@UseGuards(AuthGuard)
@Controller('members')
export class MembersController {
  constructor(private readonly membersService: MembersService) {}

  @Get()
  findAll(@Query('search') search?: string, @Query('sort') sort?: string) {
    return this.membersService.findAll({ search, sort });
  }

  @Get('overdue')
  getOverdueMembers() {
    return this.membersService.getOverdueMembers();
  }

  @Get(':id/details')
  getMemberDetails(@Param('id') id: string) {
    return this.membersService.getMemberDetails(+id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.membersService.findOne(+id);
  }

  @Post()
  create(@Body() createMemberDto: Partial<Member>) {
    return this.membersService.create(createMemberDto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateMemberDto: Partial<Member>) {
    return this.membersService.update(+id, updateMemberDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.membersService.remove(+id);
  }
}
