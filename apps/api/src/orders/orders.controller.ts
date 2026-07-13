import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';
import { AuthUser } from '../auth/auth.types';
import { OrdersService } from './orders.service';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  findAll(@CurrentUser() user: AuthUser) {
    return this.ordersService.findAll(user);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.ordersService.findOne(id, user);
  }

  @Post(':id/advance')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'COMERCIAL')
  advance(@Param('id') id: string) {
    return this.ordersService.advance(id);
  }

  @Post(':id/revert')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'COMERCIAL')
  revert(@Param('id') id: string) {
    return this.ordersService.revert(id);
  }

  @Patch(':id/items/:itemId')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'COMERCIAL')
  updateItem(
    @Param('id') id: string,
    @Param('itemId') itemId: string,
    @Body() body: { quantity?: number; unitPrice?: number },
  ) {
    return this.ordersService.updateItem(id, itemId, body);
  }

  @Post(':id/cancel')
  cancel(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.ordersService.cancel(id, user);
  }
}
