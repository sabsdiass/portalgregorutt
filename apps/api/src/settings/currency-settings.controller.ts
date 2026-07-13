import { Body, Controller, Get, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CurrencySettingsService } from './currency-settings.service';

@Controller('settings/currency')
@UseGuards(JwtAuthGuard)
export class CurrencySettingsController {
  constructor(private readonly currencySettingsService: CurrencySettingsService) {}

  @Get()
  getSettings() {
    return this.currencySettingsService.getSettings();
  }

  @Patch()
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'COMERCIAL')
  update(@Body() body: { mode?: string; manualBrlToEurRate?: number | null }) {
    return this.currencySettingsService.update(body);
  }

  @Post('refresh')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'COMERCIAL')
  refresh() {
    return this.currencySettingsService.refreshFromBancoDeEspana();
  }
}
