import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './products.entity';
import { ProductType } from './product-type.enum';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productsRepository: Repository<Product>
  ) {}

  // Overloads
  createProduct(
    type: ProductType.Product,
    ean: string,
    name: string,
    data: object
  ): Promise<Product>;

  createProduct(
    type: ProductType.Variant,
    ean: string,
    name: string,
    data: object,
    parentProductId: string
  ): Promise<Product>;

  // Implementation
  async createProduct(
    type: ProductType,
    ean: string,
    name: string,
    data: object,
    parentProductId?: string
  ): Promise<Product> {
    if (type === ProductType.Product) {
      const entity = this.productsRepository.create({
        type,
        ean,
        name,
        data,
      });
      return this.productsRepository.save(entity);
    }

    if (type === ProductType.Variant) {
      if (!parentProductId) {
        throw new BadRequestException(
          'parentProductId is required for variant/bundle products'
        );
      }

      const entity = this.productsRepository.create({
        type,
        ean,
        name,
        data,
        parentProduct: { id: parentProductId } as Product,
      });

      return this.productsRepository.save(entity);
    }

    // Exhaustiveness guard
    throw new BadRequestException('Unsupported product type');
  }

  async findAllSummaries(): Promise<
    { id: string; name: string; type: ProductType; ean: string }[]
  > {
    return this.productsRepository.find({
      select: ['id', 'name', 'type', 'ean'],
      order: { createdAt: 'ASC' },
    });
  }

  async findOneById(id: string): Promise<Product | null> {
    return this.productsRepository.findOne({
      where: { id },
      select: [
        'id',
        'type',
        'ean',
        'name',
        'data',
        'createdAt',
        'updatedAt',
        'publishedAt',
      ],
      relations: {
        parentProduct: true,
      },
    });
  }

  async findOneByEan(ean: string): Promise<Product | null> {
    return this.productsRepository.findOne({
      where: { ean },
      select: [
        'id',
        'type',
        'ean',
        'name',
        'data',
        'createdAt',
        'updatedAt',
        'publishedAt',
      ],
      relations: { parentProduct: true },
    });
  }
}
