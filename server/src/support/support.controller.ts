import { Controller, Get, Post, Body, Patch, Param, UseGuards } from '@nestjs/common';
import { SupportService } from './support.service';
import { SupportMessageStatus } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Role } from '@prisma/client';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('support')
export class SupportController {
  constructor(private readonly supportService: SupportService) {}

  @Post()
  create(@Body() createData: { name?: string; contact: string; message: string; sessionId?: string }) {
    return this.supportService.create(createData);
  }

  @Get('session/:sessionId')
  getBySessionId(@Param('sessionId') sessionId: string) {
    return this.supportService.getBySessionId(sessionId);
  }

  // Admin reply (protected) or User reply (public, but in a real app should be validated by token/session)
  @Post(':id/reply')
  reply(
    @Param('id') id: string,
    @Body() body: { message: string; isAdmin?: boolean }
  ) {
    return this.supportService.reply(+id, body.message, body.isAdmin);
  }

  @Roles('ADMIN')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get()
  findAll() {
    return this.supportService.findAll();
  }

  @Roles('ADMIN')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: SupportMessageStatus,
  ) {
    return this.supportService.updateStatus(+id, status);
  }
}
