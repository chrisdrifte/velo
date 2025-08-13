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
} from '@nestjs/common';
import { CreatePageDto } from './dto/create-page.dto';
import { PagesService } from './pages.service';
import {
  ApiBody,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
} from '@nestjs/swagger';
import { ViewPageDto } from './dto/view-page.dto';
import { UpdatePageDto } from './dto/update-page.dto';

@Controller('pages')
export class PagesController {
  constructor(private readonly pagesService: PagesService) {}

  @Post()
  @ApiBody({
    required: true,
    type: CreatePageDto,
    examples: {
      sample: {
        summary: 'Minimal page',
        value: {
          name: 'Untitled',
          data: {
            content: [
              {
                props: { children: 'Hello, world', id: 'id' },
                type: 'HeadingBlock',
              },
            ],
            root: {},
          },
        },
      },
    },
  })
  createPage(@Body() body: CreatePageDto) {
    return this.pagesService.createPage(body.name, body.data);
  }

  @Get()
  getPages() {
    return this.pagesService.findAllSummaries();
  }

  @Get(':id')
  @ApiParam({
    name: 'id',
    description: 'Page ID (UUID v4)',
    example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiOkResponse({ description: 'Found page', type: ViewPageDto })
  @ApiNotFoundResponse({ description: 'Page not found' })
  async getPageById(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string
  ) {
    const page = await this.pagesService.findOneById(id);
    if (!page) {
      throw new NotFoundException(`Page with ID ${id} not found`);
    }
    return page;
  }

  @Patch(':id')
  @ApiParam({
    name: 'id',
    description: 'Page ID (UUID v4)',
    example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiBody({
    required: true,
    type: UpdatePageDto,
    examples: {
      rename: { summary: 'Rename page', value: { name: 'Bike Fit — FAQ' } },
      updateContent: {
        summary: 'Update content data',
        value: {
          data: {
            content: [
              {
                props: { children: 'Welcome to Velo Bikes', id: 'hero' },
                type: 'HeadingBlock',
              },
            ],
            root: {},
          },
        },
      },
    },
  })
  @ApiOkResponse({ description: 'Updated page', type: ViewPageDto })
  @ApiNotFoundResponse({ description: 'Page not found' })
  async updatePage(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() body: UpdatePageDto
  ): Promise<ViewPageDto> {
    if (body.name === undefined && body.data === undefined) {
      throw new BadRequestException(
        'At least one of "name" or "data" must be provided.'
      );
    }

    const page = await this.pagesService.updatePage(id, body);
    if (!page) {
      throw new NotFoundException(`Page with ID ${id} not found`);
    }
    return page;
  }

  @Post(':id/publish')
  @ApiOperation({ summary: 'Publish a CMS page and emit CmsPagePublished@v1' })
  @ApiParam({
    name: 'id',
    description: 'Page ID (UUID v4)',
    example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed',
    schema: { type: 'string', format: 'uuid' },
  })
  async publishPage(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string
  ) {
    // throws NotFoundException if page missing
    const event = await this.pagesService.publishPage(id);
    return {
      message: 'Published',
      event,
    };
  }
}
