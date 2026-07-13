import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { RegisterService } from './auth/register.service';
import { PasswordResetService } from './auth/password-reset.service';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { RolesGuard } from './auth/roles.guard';
import { TokenService } from './auth/token.service';
import { PrismaService } from './prisma.service';
import { SummaryService } from './summary.service';
import { OrdersController } from './orders/orders.controller';
import { OrdersService } from './orders/orders.service';
import { DocumentsController } from './documents/documents.controller';
import { DocumentsService } from './documents/documents.service';
import { NewsController } from './news/news.controller';
import { NewsService } from './news/news.service';
import { UsersController } from './users/users.controller';
import { UsersService } from './users/users.service';
import { AdminUsersController } from './users/admin-users.controller';
import { AdminUsersService } from './users/admin-users.service';
import { ProductsController } from './products/products.controller';
import { ProductsService } from './products/products.service';
import { CurrencySettingsController } from './settings/currency-settings.controller';
import { CurrencySettingsService } from './settings/currency-settings.service';
import { MeController } from './me/me.controller';
import { MeService } from './me/me.service';
import { AvatarController } from './me/avatar.controller';
import { NotificationsController } from './notifications/notifications.controller';
import { NotificationsService } from './notifications/notifications.service';
import { CartController } from './cart/cart.controller';
import { CartService } from './cart/cart.service';

@Module({
  imports: [],
  controllers: [
    AppController, AuthController,
    OrdersController, DocumentsController, NewsController,
    UsersController, AdminUsersController,
    ProductsController, CurrencySettingsController,
    MeController, AvatarController, NotificationsController,
    CartController,
  ],
  providers: [
    AuthService, RegisterService, PasswordResetService,
    JwtAuthGuard, RolesGuard, TokenService,
    PrismaService, SummaryService,
    OrdersService, DocumentsService, NewsService,
    UsersService, AdminUsersService,
    ProductsService, CurrencySettingsService,
    MeService, NotificationsService,
    CartService,
  ],
})
export class AppModule {}
