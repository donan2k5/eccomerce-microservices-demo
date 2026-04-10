import { Body, Controller, Get, Param, Put } from '@nestjs/common';

import { InventoryApplicationService } from './inventory.application.service';

@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryApplicationService) {}

  @Get(':productId')
  async getInventory(@Param('productId') productId: string) {
    return this.inventoryService.getInventory(productId);
  }

  @Put(':productId')
  async setInventory(@Param('productId') productId: string, @Body() body: { quantity: number }) {
    return this.inventoryService.setInventory(productId, body.quantity);
  }
}
