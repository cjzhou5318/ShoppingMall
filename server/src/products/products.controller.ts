import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { QueryProductsDto } from './dto/query-products.dto';
import { ProductsService } from './products.service';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  list(@Query() query: QueryProductsDto) {
    return this.productsService.findAll(query);
  }

  @Get('categories')
  async categories() {
    return { data: await this.productsService.categories() };
  }

  @Get(':id')
  async detail(@Param('id', ParseIntPipe) id: number) {
    return { data: await this.productsService.findOne(id) };
  }
}
