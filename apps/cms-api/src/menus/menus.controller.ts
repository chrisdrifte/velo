import {
  Controller,
  Post,
  Body,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  BadRequestException,
  Delete,
} from '@nestjs/common';
import { CreateMenuDto } from './dto/create-menu.dto';
import { MenusService } from './menus.service';
import {
  ApiBody,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ViewMenuDto } from './dto/view-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { ViewMenuSummaryDto } from './dto/view-menu-summary.dto';

@ApiTags('menus')
@Controller('menus')
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  @Post()
  @ApiBody({
    required: true,
    type: CreateMenuDto,
    examples: {
      sample: {
        summary: 'Simple header menu',
        value: {
          name: 'Header Menu',
          slug: 'header-menu',
          description: 'Main navigation menu for the header',
          data: [
            {
              id: 'home',
              label: 'Home',
              url: '/',
              children: [],
            },
            {
              id: 'products',
              label: 'Products',
              url: '/products',
              children: [
                {
                  id: 'bikes',
                  label: 'Bikes',
                  url: '/products/bikes',
                },
              ],
            },
          ],
        },
      },
    },
  })
  createMenu(@Body() body: CreateMenuDto) {
    return this.menusService.createMenu(body);
  }

  @Get()
  @ApiOkResponse({
    description: 'List all menus (summary)',
    type: [ViewMenuSummaryDto],
  })
  getMenus() {
    return this.menusService.findAllSummaries();
  }

  @Get(':id')
  @ApiParam({
    name: 'id',
    description: 'Menu ID (UUID v4)',
    example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiOkResponse({ description: 'Found menu', type: ViewMenuDto })
  @ApiNotFoundResponse({ description: 'Menu not found' })
  async getMenuById(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ) {
    const menu = await this.menusService.findOneById(id);
    if (!menu) {
      throw new NotFoundException(`Menu with ID ${id} not found`);
    }
    return menu;
  }

  @Patch(':id')
  @ApiParam({
    name: 'id',
    description: 'Menu ID (UUID v4)',
    example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiBody({
    required: true,
    type: UpdateMenuDto,
    examples: {
      rename: { summary: 'Rename menu', value: { name: 'Footer Menu' } },
      updateData: {
        summary: 'Update menu items',
        value: {
          data: [
            {
              id: 'about',
              label: 'About',
              url: '/about',
            },
          ],
        },
      },
    },
  })
  @ApiOkResponse({ description: 'Updated menu', type: ViewMenuDto })
  @ApiNotFoundResponse({ description: 'Menu not found' })
  async updateMenu(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() body: UpdateMenuDto,
  ): Promise<ViewMenuDto> {
    if (
      body.name === undefined &&
      body.slug === undefined &&
      body.description === undefined &&
      body.data === undefined
    ) {
      throw new BadRequestException(
        'At least one of "name", "slug", "description", or "data" must be provided.',
      );
    }

    const menu = await this.menusService.updateMenu(id, body);
    if (!menu) {
      throw new NotFoundException(`Menu with ID ${id} not found`);
    }
    return menu;
  }

  @Delete(':id')
  @ApiParam({
    name: 'id',
    description: 'Menu ID (UUID v4)',
    example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiOkResponse({ description: 'Menu deleted successfully' })
  @ApiNotFoundResponse({ description: 'Menu not found' })
  async deleteMenu(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ) {
    const deleted = await this.menusService.deleteMenu(id);
    if (!deleted) {
      throw new NotFoundException(`Menu with ID ${id} not found`);
    }
    return { message: 'Menu deleted successfully' };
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
}