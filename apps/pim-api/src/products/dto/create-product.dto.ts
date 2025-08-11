import {
  IsDefined,
  IsEnum,
  IsObject,
  IsString,
  IsUUID,
  ValidateIf,
} from 'class-validator';

import { IsAbsent } from '../../common/validators/is-absent.validator';
import { ProductType } from '../product-type.enum';
import { Type as TransformType } from 'class-transformer';

export class CreateProductDto {
  @IsEnum(ProductType)
  type!: ProductType;

  @IsString()
  ean!: string;

  @IsString()
  name!: string;

  @IsDefined()
  @IsObject()
  @TransformType(() => Object)
  data!: object;

  @ValidateIf((o) => o.type === ProductType.Variant)
  @IsDefined({
    message: 'parentProductId is required for ProductType.Variant',
  })
  @IsUUID('4', { message: 'parentProductId must be a valid UUID' })
  @ValidateIf((o) => o.type === ProductType.Product)
  @IsAbsent({
    message: 'parentProductId is not valid for ProductType.Product',
  })
  parentProductId?: string;
}
