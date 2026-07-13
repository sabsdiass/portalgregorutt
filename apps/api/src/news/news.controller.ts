import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';
import { AuthUser } from '../auth/auth.types';
import { NewsService } from './news.service';

@Controller('news')
@UseGuards(JwtAuthGuard)
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  @Get()
  findAll() {
    return this.newsService.findAll();
  }

  @Get('admin/all')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'COMERCIAL')
  findAllAdmin() {
    return this.newsService.findAllAdmin();
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'COMERCIAL')
  create(@Body() body: { title: string; content: string; type: string }, @CurrentUser() user: AuthUser) {
    return this.newsService.create(body, user);
  }

  @Patch(':id/publish')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'COMERCIAL')
  publish(@Param('id') id: string) {
    return this.newsService.publish(id);
  }

  @Patch(':id/unpublish')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'COMERCIAL')
  unpublish(@Param('id') id: string) {
    return this.newsService.unpublish(id);
  }
}
