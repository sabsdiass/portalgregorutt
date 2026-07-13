import { Body, Controller, Get, Param, Patch, Post, Query, StreamableFile, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { createReadStream, existsSync } from 'fs';
import { resolve } from 'path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';
import { AuthUser } from '../auth/auth.types';
import { DocumentsService } from './documents.service';

@Controller('documents')
@UseGuards(JwtAuthGuard)
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Get()
  findAll(@Query('type') type: string | undefined, @CurrentUser() user: AuthUser) {
    return this.documentsService.findAll(user, type);
  }

  @Post('upload')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'COMERCIAL')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 20 * 1024 * 1024 } }))
  uploadDocument(
    @UploadedFile() file: { mimetype: string; size: number; buffer: Buffer; originalname: string },
    @Body() body: { productId: string; type: string; name: string },
  ) {
    return this.documentsService.uploadDocument(file, body);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'COMERCIAL')
  updateStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return this.documentsService.updateDocumentStatus(id, body);
  }

  @Get('product/:productId')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'COMERCIAL')
  findForProduct(@Param('productId') productId: string) {
    return this.documentsService.findForProduct(productId);
  }

  @Get(':id/download')
  async download(@Param('id') id: string, @CurrentUser() user: AuthUser): Promise<StreamableFile> {
    const doc = await this.documentsService.findOneForDownload(id, user);
    const filePath = resolve(process.cwd(), '../..', doc.fileAsset.path);

    if (!existsSync(filePath)) {
      throw new Error('File not found on disk');
    }

    return new StreamableFile(createReadStream(filePath), {
      type: doc.fileAsset.mimeType,
      disposition: `attachment; filename="${doc.fileAsset.originalName}"`,
    });
  }
}
