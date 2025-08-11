import {
  Controller,
  Post,
  Body,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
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
import { ProductType } from './product-type.enum';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiBody({
    required: true,
    type: CreateProductDto,
    examples: {
      simple: {
        summary: 'Product',
        value: {
          type: ProductType.Product,
          ean: '1234567890123',
          name: 'Plain Mug',
          data: {},
        },
      },
      variant: {
        summary: 'Variant of a product',
        value: {
          type: ProductType.Variant,
          ean: '1234567890124',
          name: 'Plain Mug – Red',
          data: {},
          parentProductId: '11111111-1111-1111-1111-111111111111',
        },
      },
    },
  })
  @ApiCreatedResponse({ description: 'Product created', type: ViewProductDto })
  @ApiBadRequestResponse({
    description:
      'Validation failed (e.g., invalid enum/UUID, or simple product provided parentProductId)',
  })
  @ApiConflictResponse({
    description: 'Duplicate EAN (unique constraint violation)',
  })
  createProduct(
    @Body() { type, ean, name, data, parentProductId }: CreateProductDto
  ) {
    switch (type) {
      case ProductType.Product:
        return this.productsService.createProduct(type, ean, name, data);

      case ProductType.Variant:
        if (!parentProductId) throw new Error();

        return this.productsService.createProduct(
          ProductType.Variant,
          ean,
          name,
          data,
          parentProductId
        );
    }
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
          name: { type: 'string', example: 'Plain Mug' },
        },
      },
    },
  })
  getProducts() {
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
}
