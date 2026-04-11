import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';

import { CartService } from './cart.service';
import { AddCartItemDto } from './cart.dto';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get(':userId')
  async getCart(@Param('userId') userId: string) {
    return this.cartService.getCart(userId);
  }

  @Post(':userId/items')
  async addItem(@Param('userId') userId: string, @Body() body: AddCartItemDto) {
    await this.cartService.addItem(userId, body);
    return { success: true };
  }

  @Delete(':userId/items/:productId')
  async removeItem(@Param('userId') userId: string, @Param('productId') productId: string) {
    await this.cartService.removeItem(userId, productId);
    return { success: true };
  }

  @Delete(':userId')
  async clearCart(@Param('userId') userId: string) {
    await this.cartService.clearCart(userId);
    return { success: true };
  }
}
