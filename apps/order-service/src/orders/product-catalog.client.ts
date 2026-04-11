import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import axios from 'axios';

import type { CheckoutCatalogPort } from './checkout.service';

@Injectable()
export class ProductCatalogClient implements CheckoutCatalogPort {
  private readonly baseUrl = process.env.PRODUCT_SERVICE_URL || 'http://localhost:3002';

  async getProductsByIds(
    productIds: string[]
  ): Promise<Array<{ id: string; name: string; price: number }>> {
    try {
      const responses = await Promise.all(
        productIds.map(async (productId) => {
          const response = await axios.get(`${this.baseUrl}/products/${productId}`, {
            timeout: 5000
          });
          return response.data as { id: string; name: string; price: number };
        })
      );

      return responses;
    } catch {
      throw new ServiceUnavailableException('Product catalog is unavailable');
    }
  }
}
