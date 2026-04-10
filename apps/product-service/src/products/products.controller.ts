import { Body, Controller, Get, Param, Post } from '@nestjs/common';

import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  async getProducts() {
    return this.productsService.getProducts();
  }

  @Get(':id')
  async getProduct(@Param('id') id: string) {
    return this.productsService.getProductById(id);
  }

  @Post()
  async createProduct(
    @Body() body: { name: string; description: string; price: number; imageUrl: string }
  ) {
    return this.productsService.createProduct(body);
  }
}
