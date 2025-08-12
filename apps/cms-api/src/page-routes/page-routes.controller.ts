import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBody,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { PageRoutesService } from './page-routes.service';
import { CreatePageRouteDto } from './dto/create-page-route.dto';
import { UpdatePageRouteDto } from './dto/update-page-route.dto';
import { ViewPageRouteDto } from './dto/view-page-route.dto';

@ApiTags('Page Routes')
@Controller('page-routes')
export class PageRoutesController {
  constructor(private readonly service: PageRoutesService) {}

  @Post()
  @ApiBody({
    required: true,
    type: CreatePageRouteDto,
    examples: {
      canonical: {
        summary: 'Canonical route',
        value: {
          language: 'en',
          path: '/Bikes/Road',
          pageId: '11111111-1111-4111-8111-111111111111',
          isCanonical: true,
        },
      },
      alias: {
        summary: 'Alias route (non-canonical)',
        value: {
          language: 'en',
          path: '/Bikes/Road-Bikes',
          pageId: '11111111-1111-4111-8111-111111111111',
        },
      },
    },
  })
  @ApiCreatedResponse({ type: ViewPageRouteDto })
  async create(@Body() body: CreatePageRouteDto): Promise<ViewPageRouteDto> {
    return this.service.create(body);
  }

  @Get()
  @ApiOkResponse({
    description: 'List of page routes',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
            example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed',
          },
          language: { type: 'string', example: 'en-GB' },
          path: { type: 'string', example: '/Bikes/Road' },
          pageId: {
            type: 'string',
            format: 'uuid',
            example: '11111111-1111-4111-8111-111111111111',
          },
          isCanonical: { type: 'boolean', example: true },
        },
        required: ['id', 'language', 'path', 'pageId', 'isCanonical'],
        additionalProperties: false,
      },
    },
  })
  getAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiParam({
    name: 'id',
    example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiOkResponse({ type: ViewPageRouteDto })
  @ApiNotFoundResponse({ description: 'Page route not found' })
  async getById(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string
  ): Promise<ViewPageRouteDto> {
    return this.service.findOneById(id);
  }

  @Patch(':id')
  @ApiParam({
    name: 'id',
    example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiBody({
    required: true,
    type: UpdatePageRouteDto,
    examples: {
      makeCanonical: {
        summary: 'Make canonical',
        value: { isCanonical: true },
      },
      retargetPage: {
        summary: 'Point to another page',
        value: { pageId: '22222222-2222-4222-8222-222222222222' },
      },
    },
  })
  @ApiOkResponse({ type: ViewPageRouteDto })
  @ApiNotFoundResponse({ description: 'Page route not found' })
  async update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() body: UpdatePageRouteDto
  ): Promise<ViewPageRouteDto> {
    return this.service.update(id, body);
  }
}
