import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthUser } from './auth/auth.types';
import { CurrentUser } from './auth/current-user.decorator';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { Roles } from './auth/roles.decorator';
import { RolesGuard } from './auth/roles.guard';
import { SummaryService } from './summary.service';

@Controller()
export class AppController {
  constructor(private readonly summaryService: SummaryService) {}

  @Get('health')
  health() {
    return {
      status: 'ok',
      service: 'p001-api',
      stage: 'E6-catalog-currency-settings',
    };
  }

  @Get('client/summary')
  @UseGuards(JwtAuthGuard)
  clientSummary(@CurrentUser() user: AuthUser) {
    return this.summaryService.clientSummary(user);
  }

  @Get('admin/summary')
  @Roles('ADMIN', 'COMERCIAL')
  @UseGuards(JwtAuthGuard, RolesGuard)
  adminSummary() {
    return this.summaryService.adminSummary();
  }
}
