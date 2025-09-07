import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { PageRoutesService } from './page-routes.service';
import { CreatePageRouteDto } from './dto/create-page-route.dto';
import { UpdatePageRouteDto } from './dto/update-page-route.dto';
import { ViewPageRouteDto } from './dto/view-page-route.dto';
import { ViewRedirectDto } from '../redirects/dto/view-redirect.dto';
import { DeletePageRouteQueryDto } from './dto/delete-page-route.query.dto';

@ApiTags('Page Routes')
@Controller('page-routes')
export class PageRoutesController {
  constructor(private readonly service: PageRoutesService) {}

  @Post()
  @ApiBody({
    required: true,
    type: CreatePageRouteDto,
    examples: {
      route: {
        summary: 'Route',
        value: {
          language: 'en',
          path: '/Bikes/Road',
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
          language: { type: 'string', example: 'en' },
          path: { type: 'string', example: '/Bikes/Road' },
          pageId: {
            type: 'string',
            format: 'uuid',
            example: '11111111-1111-4111-8111-111111111111',
          },
        },
        required: ['id', 'language', 'path', 'pageId'],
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
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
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
    @Body() body: UpdatePageRouteDto,
  ): Promise<ViewPageRouteDto> {
    return this.service.update(id, body);
  }

  @Delete(':id')
  @ApiParam({
    name: 'id',
    example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiQuery({
    name: 'url',
    required: true,
    description: 'Absolute http(s) URL or root-relative path',
    schema: {
      oneOf: [
        { type: 'string', format: 'uri' },
        { type: 'string', pattern: '^/(?!/).*' },
      ],
    },
    examples: {
      absolute: { value: 'http://example.com/about' },
      relative: { value: '/about' },
    },
  })
  @ApiOkResponse({
    description:
      'Route removed and a permanent redirect was created for the same language + path.',
    type: ViewRedirectDto,
  })
  @ApiNotFoundResponse({ description: 'Page route not found' })
  @ApiConflictResponse({
    description: 'A redirect already exists for this language and path.',
  })
  async deleteWithRedirect(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Query() query: DeletePageRouteQueryDto,
  ): Promise<ViewRedirectDto> {
    return this.service.deleteWithRedirect(id, query.url);
  }
}
