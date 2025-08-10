import {
  Controller,
  Post,
  Body,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { CreatePageDto } from './dto/create-page.dto';
import { PagesService } from './pages.service';
import {
  ApiBody,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiParam,
} from '@nestjs/swagger';
import { ViewPageDto } from './dto/view-page.dto';

@Controller('pages')
export class PagesController {
  constructor(private readonly pagesService: PagesService) {}

  @Get('/debug-sentry')
  getError() {
    throw new Error('My first Sentry error!');
  }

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
  @ApiOkResponse({
    description: 'Found page',
    type: ViewPageDto,
  })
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
}
