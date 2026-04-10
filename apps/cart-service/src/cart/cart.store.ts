import { Injectable } from '@nestjs/common';

@Injectable()
export class InMemoryCartStore {
  private readonly store = new Map<string, Map<string, string>>();

  async hgetall(key: string): Promise<Record<string, string>> {
    return Object.fromEntries(this.store.get(key)?.entries() || []);
  }

  async hset(key: string, field: string, value: string): Promise<void> {
    const hash = this.store.get(key) || new Map<string, string>();
    hash.set(field, value);
    this.store.set(key, hash);
  }

  async hdel(key: string, field: string): Promise<void> {
    this.store.get(key)?.delete(field);
  }

  async del(key: string): Promise<void> {
    this.store.delete(key);
  }

  async expire(): Promise<void> {
    return;
  }
}
