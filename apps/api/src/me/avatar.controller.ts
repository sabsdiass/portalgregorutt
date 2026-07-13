import { Controller, Get, Header, Param, StreamableFile } from '@nestjs/common';
import { MeService } from './me.service';

@Controller('users')
export class AvatarController {
  constructor(private readonly service: MeService) {}

  // Endpoint publico (sin JwtAuthGuard) para que <img src=...> funcione sin Authorization header.
  // El userId es cuid (no enumerable) y el contenido es de baja sensibilidad.
  @Get(':userId/avatar')
  @Header('Cache-Control', 'public, max-age=300')
  async getUserAvatar(@Param('userId') userId: string): Promise<StreamableFile> {
    const avatar = await this.service.streamAvatar(userId);
    return new StreamableFile(avatar.stream, { type: avatar.mimeType, length: avatar.size });
  }
}
