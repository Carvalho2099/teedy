import {
    Body, Controller, Get, Param, Patch, Post, Delete, Res, UseGuards
} from '@nestjs/common';
import { UrlsService } from './urls.service';
import { CreateUrlDto } from './dto/create-url.dto';
import { UpdateUrlDto } from './dto/update-url.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Response } from 'express';
import { GetUser } from '../auth/get-user.decorator';

@Controller()
export class UrlsController {
    constructor(private urlsService: UrlsService) {}

    @Post('shorten')
    async shorten(@Body() dto: CreateUrlDto, @GetUser() user: any) {
      return this.urlsService.shorten(dto.originalUrl, user?.userId);
    }

    @Get('urls')
    @UseGuards(JwtAuthGuard)
    async list(@GetUser() user: any) {
      return this.urlsService.findAllByOwner(user.userId);
    }

    @Patch('urls/:id')
    @UseGuards(JwtAuthGuard)
    async update(@Param('id') id: string, @Body() dto: UpdateUrlDto, @GetUser() user: any) {
      return this.urlsService.updateUrl(id, user.userId, dto.originalUrl);
    }

    @Delete('urls/:id')
    @UseGuards(JwtAuthGuard)
    async delete(@Param('id') id: string, @GetUser() user: any) {
      return this.urlsService.softDelete(id, user.userId);
    }

    @Get(':code')
    async redirect(@Param('code') code: string, @Res() res: Response) {
      const url = await this.urlsService.findByCode(code);
      if (!url) return res.status(404).send('Not found');
      await this.urlsService.incrementClicks(code);
      return res.redirect(url.originalUrl);
    }
}