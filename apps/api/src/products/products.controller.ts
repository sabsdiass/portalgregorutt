import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { ProductsService } from './products.service';

@Controller('products')
@UseGuards(JwtAuthGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  findAll() {
    return this.productsService.findAll();
  }

  @Get('admin/all')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'COMERCIAL')
  findAllAdmin() {
    return this.productsService.findAllAdmin();
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'COMERCIAL')
  create(
    @Body() body: {
      category: string;
      name: string;
      ncm?: string;
      packaging?: string;
      gtin?: string;
      price?: number | null;
      priceWithTax?: number | null;
      descriptionPt?: string | null;
      descriptionEs?: string | null;
      imageUrl?: string | null;
    },
  ) {
    return this.productsService.create(body);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'COMERCIAL')
  update(
    @Param('id') id: string,
    @Body() body: {
      descriptionPt?: string | null;
      descriptionEs?: string | null;
      imageUrl?: string | null;
      status?: string;
    },
  ) {
    return this.productsService.update(id, body);
  }
}
