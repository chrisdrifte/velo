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
import { RedirectsService } from './redirects.service';
import { CreateRedirectDto } from './dto/create-redirect.dto';
import { UpdateRedirectDto } from './dto/update-redirect.dto';
import { ViewRedirectDto } from './dto/view-redirect.dto';

@ApiTags('Redirects')
@Controller('redirects')
export class RedirectsController {
  constructor(private readonly service: RedirectsService) {}

  @Post()
  @ApiBody({
    required: true,
    type: CreateRedirectDto,
    examples: {
      toUrl301: {
        summary: '301 redirect to URL',
        value: {
          language: 'en',
          path: '/Old-About',
          url: 'https://velobikes.example/about',
          httpCode: 301,
        },
      },
      toUrl302: {
        summary: '302 redirect to URL',
        value: {
          language: 'fr',
          path: '/Promo',
          url: 'https://velobikes.example/fr/promo?utm=1',
          httpCode: 302,
        },
      },
    },
  })
  @ApiCreatedResponse({ type: ViewRedirectDto })
  async create(@Body() body: CreateRedirectDto): Promise<ViewRedirectDto> {
    return this.service.create(body);
  }

  @Get()
  @ApiOkResponse({
    description: 'List of redirects',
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
          path: { type: 'string', example: '/Old-About' },
          url: {
            oneOf: [
              { type: 'string', example: 'https://dev.shopvelo.io:3000/promo' },
              { type: 'null' },
            ],
          },
          httpCode: { type: 'integer', enum: [301, 302], example: 302 },
        },
        required: ['id', 'language', 'path', 'httpCode'],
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
  @ApiOkResponse({ type: ViewRedirectDto })
  @ApiNotFoundResponse({ description: 'Redirect not found' })
  async getById(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string
  ): Promise<ViewRedirectDto> {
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
    type: UpdateRedirectDto,
    examples: {
      changeUrl: {
        summary: 'Change target URL',
        value: { url: 'https://velobikes.example/new-destination' },
      },
      movePathAndLang: {
        summary: 'Move the redirect',
        value: { language: 'en-GB', path: '/Old-About-GB' },
      },
    },
  })
  @ApiOkResponse({ type: ViewRedirectDto })
  @ApiNotFoundResponse({ description: 'Redirect not found' })
  async update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() body: UpdateRedirectDto
  ): Promise<ViewRedirectDto> {
    return this.service.update(id, body);
  }
}
