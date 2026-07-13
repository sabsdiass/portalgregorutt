import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterService } from './register.service';
import { PasswordResetService } from './password-reset.service';
import { CurrentUser } from './current-user.decorator';
import { JwtAuthGuard } from './jwt-auth.guard';
import { AuthUser } from './auth.types';
import { RegisterBody } from './register.dto';

interface LoginBody {
  email?: string;
  password?: string;
}

interface ForgotBody {
  email?: string;
}

interface ResetBody {
  token?: string;
  password?: string;
}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly registerService: RegisterService,
    private readonly passwordResetService: PasswordResetService,
  ) {}

  @Post('login')
  login(@Body() body: LoginBody) {
    return this.authService.login(body.email ?? '', body.password ?? '');
  }

  @Post('register')
  register(@Body() body: RegisterBody) {
    return this.registerService.register(body ?? {});
  }

  @Post('forgot-password')
  forgotPassword(@Body() body: ForgotBody) {
    return this.passwordResetService.requestReset(body.email ?? '');
  }

  @Post('reset-password')
  resetPassword(@Body() body: ResetBody) {
    return this.passwordResetService.confirmReset(body.token ?? '', body.password ?? '');
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: AuthUser) {
    return { user };
  }
}
