import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiBody,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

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
  @ApiBody({ type: CreateMenuDto })
  @ApiOkResponse({ description: 'Menu created', type: ViewMenuDto })
  async createMenu(@Body() body: CreateMenuDto): Promise<ViewMenuDto> {
    return this.menusService.createMenu(body);
  }

  @Get()
  @ApiOperation({ summary: 'List all menus' })
  @ApiOkResponse({
    description: 'List of menus',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string' },
          slug: { type: 'string' },
          language: { type: 'string' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
        required: ['id', 'name', 'slug', 'language', 'updatedAt'],
      },
    },
  })
  async listMenus() {
    return this.menusService.findAllSummaries();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a menu by ID' })
  @ApiParam({
    name: 'id',
    description: 'Menu ID (UUID v4)',
    example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiOkResponse({ description: 'Menu details', type: ViewMenuDto })
  @ApiNotFoundResponse({ description: 'Menu not found' })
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
  @ApiOperation({ summary: 'Update a menu' })
  @ApiParam({
    name: 'id',
    description: 'Menu ID (UUID v4)',
    example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiBody({ type: UpdateMenuDto })
  @ApiOkResponse({ description: 'Updated menu', type: ViewMenuDto })
  @ApiNotFoundResponse({ description: 'Menu not found' })
  async updateMenu(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() body: UpdateMenuDto,
  ): Promise<ViewMenuDto> {
    if (body.name === undefined && body.language === undefined && body.data === undefined) {
      throw new BadRequestException(
        'At least one of "name", "language", or "data" must be provided.',
      );
    }

    const menu = await this.menusService.updateMenu(id, body);
    if (!menu) {
      throw new NotFoundException(`Menu with ID ${id} not found`);
    }
    return menu;
  }

  @Post(':id/publish')
  @ApiOperation({ summary: 'Publish a CMS menu and emit CmsMenuPublished@v1' })
  @ApiParam({
    name: 'id',
    description: 'Menu ID (UUID v4)',
    example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed',
    schema: { type: 'string', format: 'uuid' },
  })
  async publishMenu(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ) {
    // throws NotFoundException if menu missing
    const event = await this.menusService.publishMenu(id);
    return {
      message: 'Published',
      event,
    };
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a menu' })
  @ApiParam({
    name: 'id',
    description: 'Menu ID (UUID v4)',
    example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiNotFoundResponse({ description: 'Menu not found' })
  async deleteMenu(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<void> {
    const deleted = await this.menusService.deleteMenu(id);
    if (!deleted) {
      throw new NotFoundException(`Menu with ID ${id} not found`);
    }
  }
}