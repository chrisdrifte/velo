import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';

import { MenusService } from './menus.service';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { ViewMenuDto } from './dto/view-menu.dto';

@ApiTags('menus')
@Controller('menus')
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new menu' })
  @ApiResponse({ 
    status: 201, 
    description: 'Menu created successfully',
    type: ViewMenuDto,
    schema: {
      example: {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Main Navigation',
        slug: 'main-navigation',
        description: 'Top bar links',
        data: [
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
        updatedAt: '2023-08-12T16:45:00Z'
      }
    }
  })
  async createMenu(@Body() dto: CreateMenuDto): Promise<ViewMenuDto> {
    return this.menusService.createMenu(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all menus (summary)' })
  @ApiResponse({ 
    status: 200, 
    description: 'List of menu summaries',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
          name: { type: 'string', example: 'Main Navigation' },
          slug: { type: 'string', example: 'main-navigation' },
          updatedAt: { type: 'string', example: '2023-08-12T16:45:00Z' }
        }
      }
    }
  })
  async listMenus(): Promise<{ id: string; name: string; slug: string; updatedAt: string }[]> {
    return this.menusService.findAllSummaries();
  }

  @Get(':id')
  @ApiParam({
    name: 'id',
    description: 'Menu UUID',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiOperation({ summary: 'Get menu by ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Menu details',
    type: ViewMenuDto 
  })
  @ApiResponse({ status: 404, description: 'Menu not found' })
  async getMenu(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<ViewMenuDto> {
    const menu = await this.menusService.findOneById(id);
    if (!menu) {
      throw new NotFoundException(`Menu with ID ${id} not found`);
    }
    return menu;
  }

  @Patch(':id')
  @ApiParam({
    name: 'id',
    description: 'Menu UUID',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiOperation({ summary: 'Update menu' })
  @ApiResponse({ 
    status: 200, 
    description: 'Menu updated successfully',
    type: ViewMenuDto 
  })
  @ApiResponse({ status: 404, description: 'Menu not found' })
  async updateMenu(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdateMenuDto,
  ): Promise<ViewMenuDto> {
    const menu = await this.menusService.updateMenu(id, dto);
    if (!menu) {
      throw new NotFoundException(`Menu with ID ${id} not found`);
    }
    return menu;
  }

  @Post(':id/publish')
  @ApiParam({
    name: 'id',
    description: 'Menu UUID',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiOperation({ summary: 'Publish menu to storefront' })
  @ApiResponse({ 
    status: 200, 
    description: 'Menu published successfully',
    schema: {
      type: 'object',
      properties: {
        type: { type: 'string', example: 'CmsMenuPublished@v1' },
        eventId: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
        slug: { type: 'string', example: 'main-navigation' },
        name: { type: 'string', example: 'Main Navigation' },
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              label: { type: 'string' },
              url: { type: 'string' },
              metadata: { type: 'object' },
              children: { type: 'array' }
            }
          }
        },
        contentHash: { type: 'string', example: 'a21f7cfb2d1f4b8d8f6e9a3c5b2e8f4d7c9a1e3f5b8c2d4f6a9c1e3f5b8c2d4f' },
        publishedAt: { type: 'string', example: '2023-08-12T16:45:00Z' },
        occurredAt: { type: 'string', example: '2023-08-12T16:45:00Z' }
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Menu not found' })
  async publishMenu(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ) {
    return this.menusService.publishMenu(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiParam({
    name: 'id',
    description: 'Menu UUID',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiOperation({ summary: 'Delete menu' })
  @ApiResponse({ status: 204, description: 'Menu deleted successfully' })
  @ApiResponse({ status: 404, description: 'Menu not found' })
  async deleteMenu(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<void> {
    const deleted = await this.menusService.deleteMenu(id);
    if (!deleted) {
      throw new NotFoundException(`Menu with ID ${id} not found`);
    }
  }
}