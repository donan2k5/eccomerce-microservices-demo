import { Controller, Get, Req, UseGuards } from '@nestjs/common';

import { JwtAuthGuard } from '@shared/guards/jwt-auth.guard';

@Controller('users')
export class UsersController {
  @UseGuards(JwtAuthGuard)
  @Get('me')
  getMe(@Req() req: { user: unknown }) {
    return req.user;
  }
}
