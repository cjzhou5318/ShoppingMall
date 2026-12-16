import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

export class AddToCartDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  productId: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(99)
  quantity: number = 1;
}
