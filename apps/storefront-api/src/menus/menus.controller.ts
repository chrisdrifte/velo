import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';

import { MenusService } from './menus.service';
import { ViewMenuDto } from './dto/view-menu.dto';

// Type definition for insertMenus payload (matches storefront-worker)
type InsertMenusDto = {
  eventId: string;
  occurredAt: string;
  rows: Array<{
    slug: string;
    name: string;
    items: any[];
    contentHash: string;
    publishedAt: string;
  }>;
};

@ApiTags('menus')
@Controller('menus')
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  @Get(':slug')
  @ApiParam({
    name: 'slug',
    description: 'Menu slug',
    example: 'main-navigation',
  })
  @ApiOperation({ summary: 'Get menu by slug' })
  @ApiResponse({ 
    status: 200, 
    description: 'Menu details',
    type: ViewMenuDto,
    schema: {
      example: {
        slug: 'main-navigation',
        name: 'Main Navigation',
        items: [
          {
            id: '9e0a1234-5678-9012-3456-789012345678',
            label: 'Bikes',
            url: 'http://example.com/bikes',
            children: [
              {
                id: 'a1b21234-5678-9012-3456-789012345678',
                label: 'Road',
                url: 'http://example.com/bikes/road'
              }
            ]
          }
        ],
        contentHash: 'a21fc9b2d1f4b8d8f6e9a3c5b2e8f4d7c9a1e3f5b8c2d4f6a9c1e3f5b8c2d4f',
        publishedAt: '2023-08-12T16:45:00Z',
        updatedAt: '2023-08-12T16:45:00Z'
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Menu not found' })
  async getMenuBySlug(@Param('slug') slug: string): Promise<ViewMenuDto> {
    const menu = await this.menusService.findBySlug(slug);
    if (!menu) {
      throw new NotFoundException(`Menu with slug '${slug}' not found`);
    }
    return menu;
  }

  @Get()
  @ApiOperation({ summary: 'Get all menu slugs' })
  @ApiResponse({ 
    status: 200, 
    description: 'List of menu slugs',
    schema: {
      type: 'object',
      properties: {
        slugs: {
          type: 'array',
          items: { type: 'string' },
          example: ['main-navigation', 'footer-links', 'sidebar-menu']
        }
      }
    }
  })
  async getAllMenus(): Promise<{ slugs: string[] }> {
    return this.menusService.findAllSlugs();
  }

  @Post()
  @ApiOperation({ 
    summary: 'Insert menus (internal use by storefront-worker)',
    description: 'This endpoint is used internally by the storefront-worker to upsert published menus'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Menus inserted successfully',
    schema: {
      type: 'object',
      properties: {
        inserted: { type: 'number', example: 1 },
        skipped: { type: 'number', example: 0 }
      }
    }
  })
  async insertMenus(@Body() dto: InsertMenusDto): Promise<{ inserted: number; skipped: number }> {
    return this.menusService.insertMenus(dto);
  }
}