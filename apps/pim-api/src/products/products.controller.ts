import {
  Controller,
  Post,
  Body,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService } from './products.service';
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
import { ViewProductDto } from './dto/view-product.dto';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiBody({
    required: true,
    type: CreateProductDto,
    examples: {
      bike: {
        summary: 'Road bike',
        value: {
          ean: '8712345678901',
          name: 'Veloci Comet 700c Carbon Road Bike — Size 54',
          data: {},
          taxGroupId: 3,
        },
      },
    },
  })
  @ApiCreatedResponse({ description: 'Product created', type: ViewProductDto })
  @ApiBadRequestResponse({
    description:
      'Validation failed (e.g., invalid EAN format, missing fields, or wrong types).',
  })
  @ApiConflictResponse({
    description: 'Duplicate EAN (unique constraint violation)',
  })
  createProduct(@Body() body: CreateProductDto) {
    return this.productsService.createProduct(body);
  }

  @Get()
  @ApiOkResponse({
    description: 'List of product summaries',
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
          name: {
            type: 'string',
            example: 'Veloci Comet 700c Carbon Road Bike — Size 54',
          },
          ean: {
            oneOf: [
              { type: 'string', example: '5901234123457' },
              { type: 'null' },
            ],
            description: 'Optional EAN (may be null).',
          },
        },
        required: ['id', 'name'],
        additionalProperties: false,
      },
    },
  })
  getProducts() {
    // Service returns { id, name, ean | null }[]
    return this.productsService.findAllSummaries();
  }

  @Get(':id')
  @ApiParam({
    name: 'id',
    description: 'Product ID (UUID v4)',
    example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiOkResponse({ description: 'Found product', type: ViewProductDto })
  @ApiNotFoundResponse({ description: 'Product not found' })
  async getProductById(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string
  ) {
    const product = await this.productsService.findOneById(id);
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return product;
  }

  @Patch(':id')
  @ApiParam({
    name: 'id',
    description: 'Product ID (UUID v4)',
    example: 'e78e0c5a-1869-4d3b-9918-365c5652d3ed',
    schema: { type: 'string', format: 'uuid' },
  })
  @ApiBody({
    required: true,
    type: UpdateProductDto,
    examples: {
      rename: {
        summary: 'Rename + set EAN',
        value: {
          name: 'Veloci Comet 700c — Team Edition',
          ean: '5901234123457',
        },
      },
      clearEan: {
        summary: 'Clear EAN',
        value: {
          ean: null,
        },
      },
      changeTaxGroup: {
        summary: 'Change tax group',
        value: {
          taxGroupId: 4,
        },
      },
      replaceData: {
        summary: 'Replace data object',
        value: {
          data: {},
        },
      },
    },
  })
  @ApiOkResponse({ description: 'Updated product', type: ViewProductDto })
  @ApiBadRequestResponse({
    description: 'Validation failed (e.g., invalid EAN format).',
  })
  @ApiConflictResponse({
    description: 'Duplicate EAN (unique constraint violation)',
  })
  @ApiNotFoundResponse({ description: 'Product not found' })
  async updateProduct(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() body: UpdateProductDto
  ) {
    const product = await this.productsService.updateProduct(id, body);
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return product;
  }
}
