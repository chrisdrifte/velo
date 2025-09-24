import {
  Body,
  Controller,
  Get,
  HttpCode,
  NotFoundException,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

import { MenusService } from './menus.service';
import { InsertMenusDto } from './dto/insert-menus.dto';

@ApiTags('menus')
@Controller('menus')
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  @Post()
  @HttpCode(200)
  @ApiOperation({ summary: 'Insert menu from event' })
  @ApiBody({ type: InsertMenusDto })
  @ApiOkResponse({
    description: 'Inserted versioned row into storefront_menus',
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
  async insert(@Body() body: InsertMenusDto) {
    return this.menusService.insertFromEvent(body);
  }

  @Get()
  @ApiOperation({ summary: 'List latest menus for each (slug, language) pair' })
  @ApiOkResponse({
    description: 'List of latest menus',
    schema: {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              slug: { type: 'string' },
              language: { type: 'string' },
              name: { type: 'string' },
              updatedAt: { type: 'string', format: 'date-time' },
            },
            required: ['slug', 'language', 'name', 'updatedAt'],
          },
        },
      },
      required: ['items'],
    },
  })
  async list() {
    return this.menusService.list();
  }

  @Get('resolve')
  @ApiOperation({ summary: 'Get latest menu by slug and language' })
  @ApiQuery({ name: 'slug', example: 'main-nav' })
  @ApiQuery({ name: 'language', example: 'en' })
  @ApiOkResponse({
    description: 'Menu details',
    schema: {
      type: 'object',
      properties: {
        slug: { type: 'string' },
        language: { type: 'string' },
        name: { type: 'string' },
        items: { type: 'array' },
        publishedAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  async resolve(@Query('slug') slug: string, @Query('language') language: string) {
    if (!slug || !language) {
      throw new NotFoundException('Both slug and language are required');
    }

    const menu = await this.menusService.resolveLatest(slug, language);
    if (!menu) {
      throw new NotFoundException(`Menu not found for slug: ${slug}, language: ${language}`);
    }

    return {
      slug: menu.slug,
      language: menu.language,
      name: menu.name,
      items: menu.items,
      publishedAt: menu.publishedAt.toISOString(),
    };
  }
}