// src/pim/tax-groups.controller.ts
import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

import { CreateTaxGroupDto } from './dto/create-tax-group.dto';
import { UpdateTaxGroupDto } from './dto/update-tax-group.dto';
import { ViewTaxGroupDto } from './dto/view-tax-group.dto';
import { TaxGroupsService } from './tax-groups.service';

@ApiTags('tax-groups')
@Controller('tax-groups')
export class TaxGroupsController {
  constructor(private readonly service: TaxGroupsService) {}

  @Post()
  @ApiBody({
    required: true,
    type: CreateTaxGroupDto,
    examples: {
      es: {
        summary: 'ES Standard',
        value: { shipping_zone: 'ES', name: 'ES Standard 21%', rate: 0.21 },
      },
      us: {
        summary: 'US Standard',
        value: { shipping_zone: 'US', name: 'US Standard 7.25%', rate: 0.0725 },
      },
    },
  })
  @ApiCreatedResponse({
    description: 'Tax group created',
    type: ViewTaxGroupDto,
  })
  @ApiBadRequestResponse({
    description:
      'Validation failed (e.g., invalid shipping_zone/rate) or shipping_zone does not exist (FK).',
  })
  create(@Body() dto: CreateTaxGroupDto): Promise<ViewTaxGroupDto> {
    return this.service.create(dto);
  }

  @Get()
  @ApiOkResponse({
    description: 'List of tax groups',
    schema: {
      type: 'array',
      items: { $ref: getRef(ViewTaxGroupDto) },
    },
  } as any)
  findAll(): Promise<ViewTaxGroupDto[]> {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiParam({
    name: 'id',
    description: 'Tax group ID (integer)',
    example: 3,
    schema: { type: 'integer', format: 'int32' },
  })
  @ApiOkResponse({ description: 'Found tax group', type: ViewTaxGroupDto })
  @ApiNotFoundResponse({ description: 'Tax group not found' })
  async findOne(
    @Param('id', ParseIntPipe) id: number
  ): Promise<ViewTaxGroupDto> {
    const row = await this.service.findOneById(id);
    if (!row) throw new NotFoundException(`Tax group with id ${id} not found`);
    return row;
  }

  @Patch(':id')
  @ApiParam({
    name: 'id',
    description: 'Tax group ID (integer)',
    example: 3,
    schema: { type: 'integer', format: 'int32' },
  })
  @ApiBody({
    required: true,
    type: UpdateTaxGroupDto,
    examples: {
      rename: {
        summary: 'Rename',
        value: { name: 'EU Reduced 10%' },
      },
      changeZoneAndRate: {
        summary: 'Change shipping_zone and rate',
        value: { shipping_zone: 'EU', rate: 0.2 },
      },
    },
  })
  @ApiOkResponse({ description: 'Updated tax group', type: ViewTaxGroupDto })
  @ApiBadRequestResponse({
    description:
      'Validation failed (e.g., invalid shipping_zone/rate) or shipping_zone does not exist (FK).',
  })
  @ApiNotFoundResponse({ description: 'Tax group not found' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTaxGroupDto
  ): Promise<ViewTaxGroupDto> {
    const row = await this.service.update(id, dto);
    if (!row) throw new NotFoundException(`Tax group with id ${id} not found`);
    return row;
  }
}

// Helper to keep Swagger refs tidy without circular import headaches
function getRef(cls: any) {
  return `#/components/schemas/${cls.name}`;
}
