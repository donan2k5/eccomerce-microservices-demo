import { ProductsService } from './products.service';

describe('ProductsService', () => {
  it('returns cached products when available', async () => {
    const repository = {
      findAll: jest.fn(async () => []),
      findById: jest.fn(async () => null),
      create: jest.fn(async (input) => ({
        id: 'unused',
        createdAt: new Date('2026-04-11T00:00:00.000Z'),
        ...input
      }))
    };
    const cache: any = {
      get: jest.fn(async () => [
        {
          id: 'product-1',
          name: 'Mouse',
          description: 'Wireless mouse',
          price: 25,
          imageUrl: 'https://cdn.example.com/mouse.jpg',
          createdAt: new Date('2026-04-11T00:00:00.000Z')
        }
      ]),
      set: jest.fn(async () => undefined),
      del: jest.fn(async () => undefined)
    };

    const service = new ProductsService(repository, cache);

    const result = await service.getProducts();

    expect(result).toEqual([
      {
        id: 'product-1',
        name: 'Mouse',
        description: 'Wireless mouse',
        price: 25,
        imageUrl: 'https://cdn.example.com/mouse.jpg',
        createdAt: new Date('2026-04-11T00:00:00.000Z')
      }
    ]);
    expect(repository.findAll).not.toHaveBeenCalled();
  });

  it('loads products from repository and caches them on miss', async () => {
    const repository = {
      findAll: jest.fn(async () => [
        {
          id: 'product-2',
          name: 'Keyboard',
          description: 'Mechanical keyboard',
          price: 79,
          imageUrl: 'https://cdn.example.com/keyboard.jpg',
          createdAt: new Date('2026-04-11T00:00:00.000Z')
        }
      ]),
      findById: jest.fn(async () => null),
      create: jest.fn(async (input) => ({
        id: 'unused',
        createdAt: new Date('2026-04-11T00:00:00.000Z'),
        ...input
      }))
    };
    const cache: any = {
      get: jest.fn(async () => null),
      set: jest.fn(async () => undefined),
      del: jest.fn(async () => undefined)
    };

    const service = new ProductsService(repository, cache);

    const result = await service.getProducts();

    expect(result).toEqual([
      {
        id: 'product-2',
        name: 'Keyboard',
        description: 'Mechanical keyboard',
        price: 79,
        imageUrl: 'https://cdn.example.com/keyboard.jpg',
        createdAt: new Date('2026-04-11T00:00:00.000Z')
      }
    ]);
    expect(cache.set).toHaveBeenCalledWith('products:all', result, 3600);
  });

  it('invalidates list cache when a product is created', async () => {
    const repository = {
      findAll: jest.fn(async () => []),
      findById: jest.fn(async () => null),
      create: jest.fn(async (input) => ({
        id: 'product-3',
        createdAt: new Date('2026-04-11T00:00:00.000Z'),
        ...input
      }))
    };
    const cache: any = {
      get: jest.fn(async () => null),
      set: jest.fn(async () => undefined),
      del: jest.fn(async () => undefined)
    };

    const service = new ProductsService(repository, cache);

    const result = await service.createProduct({
      name: 'Monitor',
      description: '4K',
      price: 399,
      imageUrl: 'https://cdn.example.com/monitor.jpg'
    });

    expect(result.id).toBe('product-3');
    expect(cache.del).toHaveBeenCalledWith('products:all');
  });
});
