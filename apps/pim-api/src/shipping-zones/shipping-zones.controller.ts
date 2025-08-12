import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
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
import { ShippingZonesService } from './shipping-zones.service';
import { CreateShippingZoneDto } from './dto/create-shipping-zone.dto';
import { UpdateShippingZoneDto } from './dto/update-shipping-zone.dto';
import { ViewShippingZoneDto } from './dto/view-shipping-zone.dto';

@ApiTags('shipping-zones')
@Controller('shipping-zones')
export class ShippingZonesController {
  constructor(private readonly svc: ShippingZonesService) {}

  @Post()
  @ApiBody({
    required: true,
    type: CreateShippingZoneDto,
    examples: {
      es: { summary: 'Spain', value: { shipping_zone: 'ES', name: 'Spain' } },
      eu: {
        summary: 'European Union',
        value: { shipping_zone: 'EU', name: 'European Union' },
      },
    },
  })
  @ApiCreatedResponse({
    description: 'Shipping zone created',
    type: ViewShippingZoneDto,
  })
  @ApiBadRequestResponse({
    description: 'Validation failed (invalid code or missing fields).',
  })
  @ApiConflictResponse({
    description: 'Shipping zone already exists (PK conflict).',
  })
  create(@Body() dto: CreateShippingZoneDto) {
    return this.svc.create(dto);
  }

  @Get()
  @ApiOkResponse({
    description: 'All shipping zones',
    type: ViewShippingZoneDto,
    isArray: true,
  })
  findAll() {
    return this.svc.findAll();
  }

  @Get(':code')
  @ApiParam({
    name: 'code',
    description: 'Shipping zone code (2–5 uppercase letters)',
    example: 'ES',
    schema: {
      type: 'string',
      pattern: '^[A-Z]{2,5}$',
      minLength: 2,
      maxLength: 5,
    },
  })
  @ApiOkResponse({ description: 'Found zone', type: ViewShippingZoneDto })
  @ApiNotFoundResponse({ description: 'Zone not found' })
  async findOne(@Param('code') rawCode: string) {
    const code = this.normalizeCodeOrThrow(rawCode);
    const zone = await this.svc.findOne(code);
    if (!zone) throw new NotFoundException(`Shipping zone '${code}' not found`);
    return zone;
  }

  @Patch(':code')
  @ApiParam({
    name: 'code',
    description: 'Shipping zone code (2–5 uppercase letters)',
    example: 'ES',
    schema: {
      type: 'string',
      pattern: '^[A-Z]{2,5}$',
      minLength: 2,
      maxLength: 5,
    },
  })
  @ApiBody({
    required: true,
    type: UpdateShippingZoneDto,
    examples: {
      rename: { summary: 'Rename zone', value: { name: 'España' } },
    },
  })
  @ApiOkResponse({ description: 'Updated zone', type: ViewShippingZoneDto })
  @ApiBadRequestResponse({ description: 'Validation failed.' })
  @ApiNotFoundResponse({ description: 'Zone not found' })
  async update(
    @Param('code') rawCode: string,
    @Body() dto: UpdateShippingZoneDto
  ) {
    const code = this.normalizeCodeOrThrow(rawCode);
    const updated = await this.svc.update(code, dto);
    if (!updated)
      throw new NotFoundException(`Shipping zone '${code}' not found`);
    return updated;
  }

  // — helpers —
  private normalizeCodeOrThrow(input: string): string {
    const code = (input ?? '').trim().toUpperCase();
    if (!/^[A-Z]{2,5}$/.test(code)) {
      throw new BadRequestException(
        "Invalid 'code': must be 2–5 uppercase letters (e.g., 'ES', 'EU')."
      );
    }
    return code;
  }
}
