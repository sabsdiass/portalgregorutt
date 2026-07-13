import { Body, Controller, Get, Header, Patch, Post, StreamableFile, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { AuthUser } from '../auth/auth.types';
import { MeService } from './me.service';

interface UpdateBody {
  firstName?: string;
  lastName?: string;
  mobilePhone?: string;
  address?: {
    line1?: string;
    line2?: string | null;
    city?: string;
    region?: string | null;
    postalCode?: string;
  };
}

interface PasswordBody {
  currentPassword?: string;
  newPassword?: string;
}

@Controller('me')
@UseGuards(JwtAuthGuard)
export class MeController {
  constructor(private readonly service: MeService) {}

  @Get()
  getMe(@CurrentUser() user: AuthUser) {
    return this.service.getMe(user);
  }

  @Patch()
  update(@CurrentUser() user: AuthUser, @Body() body: UpdateBody) {
    return this.service.update(user, body ?? {});
  }

  @Post('password')
  changePassword(@CurrentUser() user: AuthUser, @Body() body: PasswordBody) {
    return this.service.changePassword(user, body ?? {});
  }

  @Post('avatar')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 2 * 1024 * 1024 } }))
  uploadAvatar(
    @CurrentUser() user: AuthUser,
    @UploadedFile() file: { mimetype: string; size: number; buffer: Buffer; originalname: string },
  ) {
    return this.service.uploadAvatar(user, file);
  }

  @Get('avatar')
  @Header('Cache-Control', 'private, max-age=300')
  async getOwnAvatar(@CurrentUser() user: AuthUser): Promise<StreamableFile> {
    const avatar = await this.service.streamAvatar(user.id);
    return new StreamableFile(avatar.stream, { type: avatar.mimeType, length: avatar.size });
  }
}
