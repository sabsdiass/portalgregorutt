import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';
import { AuthUser, Role } from '../auth/auth.types';
import { AdminUsersService } from './admin-users.service';

interface UpdateBody {
  firstName?: string;
  lastName?: string;
  mobilePhone?: string;
  role?: Role;
}

@Controller('admin/users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'COMERCIAL')
export class AdminUsersController {
  constructor(private readonly service: AdminUsersService) {}

  @Get()
  list(
    @Query('status') status?: string,
    @Query('role') role?: string,
    @Query('q') q?: string,
  ) {
    return this.service.list({ status, role, q });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id/activate')
  activate(@Param('id') id: string, @CurrentUser() actor: AuthUser) {
    return this.service.activate(id, actor);
  }

  @Patch(':id/disable')
  disable(@Param('id') id: string, @CurrentUser() actor: AuthUser) {
    return this.service.disable(id, actor);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: UpdateBody, @CurrentUser() actor: AuthUser) {
    return this.service.update(id, body ?? {}, actor);
  }
}
