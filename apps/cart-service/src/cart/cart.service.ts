import { Injectable } from '@nestjs/common';

export interface CartItem {
  productId: string;
  quantity: number;
  price: number;
  name: string;
}

export interface CartStorePort {
  hgetall(key: string): Promise<Record<string, string>>;
  hset(key: string, field: string, value: string): Promise<void>;
  hdel(key: string, field: string): Promise<void>;
  del(key: string): Promise<void>;
  expire(key: string, ttlSeconds: number): Promise<void>;
}

@Injectable()
export class CartService {
  constructor(private readonly store: CartStorePort) {}

  async getCart(userId: string): Promise<CartItem[]> {
    const raw = await this.store.hgetall(this.buildKey(userId));
    return Object.values(raw).map((value) => JSON.parse(value) as CartItem);
  }

  async addItem(userId: string, item: CartItem): Promise<void> {
    const key = this.buildKey(userId);
    await this.store.hset(key, item.productId, JSON.stringify(item));
    await this.store.expire(key, 7 * 24 * 60 * 60);
  }

  async removeItem(userId: string, productId: string): Promise<void> {
    await this.store.hdel(this.buildKey(userId), productId);
  }

  async clearCart(userId: string): Promise<void> {
    await this.store.del(this.buildKey(userId));
  }

  private buildKey(userId: string): string {
    return `cart:${userId}`;
  }
}
