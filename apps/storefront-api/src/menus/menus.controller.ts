import {
  Body,
  Controller,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import {
  ApiBody,
  ApiOkResponse,
  ApiParam,
  ApiTags,
  ApiNotFoundResponse,
  ApiResponse,
} from '@nestjs/swagger';
import { MenusService } from './menus.service';
import { InsertMenuDto } from './dto/insert-menu.dto';
import { ViewMenuDto } from './dto/view-menu.dto';
import type { Request, Response } from 'express';

@ApiTags('menus')
@Controller('menus')
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  @Post()
  @HttpCode(200)
  @ApiBody({ type: InsertMenuDto })
  @ApiOkResponse({
    description: 'Inserted menu into storefront_menus',
    schema: {
      type: 'object',
      properties: {
        inserted: { type: 'integer', example: 1 },
        skipped: { type: 'integer', example: 0 },
      },
      required: ['inserted', 'skipped'],
      additionalProperties: false,
    },
  })
  insert(@Body() body: InsertMenuDto) {
    return this.menusService.insertFromEvent(body);
  }

  @Get(':slug')
  @ApiParam({
    name: 'slug',
    description: 'Menu slug',
    example: 'header-menu',
    schema: { type: 'string' },
  })
  @ApiOkResponse({ description: 'Found menu', type: ViewMenuDto })
  @ApiNotFoundResponse({ description: 'Menu not found' })
  @ApiResponse({
    status: 304,
    description: 'Not Modified (ETag match)',
  })
  async getMenuBySlug(
    @Param('slug') slug: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const menu = await this.menusService.findBySlug(slug);
    if (!menu) {
      throw new NotFoundException(`Menu with slug '${slug}' not found`);
    }

    // Set ETag header for caching
    const etag = `"${menu.contentHash}"`;
    res.set('ETag', etag);

    // Check If-None-Match header
    const ifNoneMatch = req.headers['if-none-match'];
    if (ifNoneMatch === etag) {
      return res.status(304).end();
    }

    return res.json(menu);
  }
}