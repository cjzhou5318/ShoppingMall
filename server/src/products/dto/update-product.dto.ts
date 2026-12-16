import { PartialType } from '@nestjs/swagger';
import { CreateProductDto } from './create-product.dto';

/** 所有字段可选；传入的字段仍按创建时的规则校验 */
export class UpdateProductDto extends PartialType(CreateProductDto) {}
