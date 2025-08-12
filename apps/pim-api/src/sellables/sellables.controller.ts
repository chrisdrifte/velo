import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';

import { SellablesService } from './sellables.service';
import { ListSellablesQueryDto } from './dto/list-sellables.query.dto';
import { CreatePriceDto } from './dto/create-price.dto';
import { CreateAvailabilityDto } from './dto/create-availability.dto';
import { GetPricesQueryDto } from './dto/get-prices.query.dto';
import { GetAvailabilityQueryDto } from './dto/get-availability.query.dto';

@Controller('sellables')
export class SellablesController {
  constructor(private readonly service: SellablesService) {}

  @Get()
  list(@Query() q: ListSellablesQueryDto) {
    return this.service.list(q);
  }

  @Get(':id')
  getOne(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.service.getOne(id);
  }

  @Post(':id/prices')
  addPrice(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: CreatePriceDto
  ) {
    return this.service.addPrice(id, dto);
  }

  @Post(':id/availability')
  addAvailability(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: CreateAvailabilityDto
  ) {
    return this.service.addAvailability(id, dto);
  }

  @Get(':id/prices')
  getPrices(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Query() q: GetPricesQueryDto
  ) {
    return this.service.getPrices(id, q);
  }

  @Get(':id/availability')
  getAvailability(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Query() q: GetAvailabilityQueryDto
  ) {
    return this.service.getAvailability(id, q);
  }
}
