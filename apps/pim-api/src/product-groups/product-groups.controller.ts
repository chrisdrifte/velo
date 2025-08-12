import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

import { ProductGroupsService } from './product-groups.service';
import { CreateProductGroupDto } from './dto/create-product-group.dto';
import { UpdateProductGroupDto } from './dto/update-product-group.dto';
import { AddGroupItemDto } from './dto/add-group-item.dto';
import { ViewProductGroupDto } from './dto/view-product-group.dto';

@ApiTags('product-groups')
@Controller('product-groups')
export class ProductGroupsController {
  constructor(private readonly service: ProductGroupsService) {}

  @Post()
  @ApiBody({
    required: true,
    type: CreateProductGroupDto,
    examples: {
      variant: {
        summary: 'Variant group (no sellable)',
        value: { type: 'variant', name: 'Comet Jersey — Sizes', data: {} },
      },
      bundle: {
        summary: 'Bundle group (has sellable via trigger)',
        value: { type: 'bundle', name: 'Helmet + Gloves Bundle', data: {} },
      },
    },
  })
  @ApiCreatedResponse({
    description: 'Group created',
    type: ViewProductGroupDto,
  })
  @ApiBadRequestResponse({ description: 'Validation failed.' })
  create(@Body() dto: CreateProductGroupDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOkResponse({
    description: 'List of group summaries',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          type: { type: 'string', enum: ['variant', 'bundle'] },
          name: { type: 'string' },
        },
      },
    },
  })
  findAll() {
    return this.service.findAllSummaries();
  }

  @Get(':id')
  @ApiParam({
    name: 'id',
    description: 'Group ID (UUID v4)',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiOkResponse({ description: 'Found group', type: ViewProductGroupDto })
  @ApiNotFoundResponse({ description: 'Group not found' })
  async findOne(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    const row = await this.service.findOneById(id);
    if (!row) throw new NotFoundException(`Group ${id} not found`);
    return row;
  }

  @Patch(':id')
  @ApiParam({
    name: 'id',
    description: 'Group ID (UUID v4)',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiBody({
    required: true,
    type: UpdateProductGroupDto,
    examples: {
      rename: { summary: 'Rename', value: { name: 'New Group Name' } },
      retag: { summary: 'Replace data', value: { data: { color: 'red' } } },
      changeType: {
        summary: 'Switch type (bundle/variant)',
        value: { type: 'bundle' },
      },
    },
  })
  @ApiOkResponse({ description: 'Updated group', type: ViewProductGroupDto })
  @ApiBadRequestResponse({ description: 'Validation failed.' })
  @ApiConflictResponse({
    description:
      'For variant groups: product already in a different variant group.',
  })
  @ApiNotFoundResponse({ description: 'Group not found' })
  async update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdateProductGroupDto
  ) {
    const row = await this.service.update(id, dto);
    if (!row) throw new NotFoundException(`Group ${id} not found`);
    return row;
  }

  @Post(':id/items')
  @ApiParam({
    name: 'id',
    description: 'Group ID (UUID v4)',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiBody({
    required: true,
    type: AddGroupItemDto,
    examples: {
      add: {
        summary: 'Add product to group',
        value: { productId: '11111111-1111-4111-8111-111111111111' },
      },
    },
  })
  @ApiCreatedResponse({
    description:
      'Item added. If the item already exists in the group, returns { added: false }.',
    schema: {
      type: 'object',
      properties: { added: { type: 'boolean' } },
    },
  })
  @ApiBadRequestResponse({
    description: 'Invalid groupId/productId or validation failed.',
  })
  @ApiConflictResponse({
    description:
      'For variant groups: product already belongs to a different variant group.',
  })
  @ApiNotFoundResponse({ description: 'Group or product not found' })
  async addItem(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: AddGroupItemDto
  ) {
    await this.service.ensureGroup(id);
    await this.service.ensureProduct(dto.productId);

    return this.service.addItem(id, dto);
  }

  @Get(':id/items')
  @ApiParam({
    name: 'id',
    description: 'Group ID (UUID v4)',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiOkResponse({
    description: 'Products in the group (summaries)',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          ean: { anyOf: [{ type: 'string' }, { type: 'null' }] },
          name: { type: 'string' },
        },
      },
    },
  })
  @ApiNotFoundResponse({ description: 'Group not found' })
  async listItems(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string
  ) {
    await this.service.ensureGroup(id);
    return this.service.listItems(id);
  }

  @Delete(':id/items/:productId')
  @ApiParam({
    name: 'id',
    description: 'Group ID (UUID v4)',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiParam({
    name: 'productId',
    description: 'Product ID (UUID v4)',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiOkResponse({
    description: 'Removal result',
    schema: {
      type: 'object',
      properties: { removed: { type: 'boolean' } },
    },
  })
  @ApiNotFoundResponse({ description: 'Group not found' })
  async removeItem(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Param('productId', new ParseUUIDPipe({ version: '4' })) productId: string
  ) {
    await this.service.ensureGroup(id);
    return this.service.removeItem(id, productId);
  }
}
