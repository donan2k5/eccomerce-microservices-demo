import { CartService } from './cart.service';

describe('CartService', () => {
  it('adds an item to the cart and sets cart ttl', async () => {
    const store = {
      hgetall: jest.fn(async () => ({})),
      hset: jest.fn(async () => undefined),
      hdel: jest.fn(async () => undefined),
      del: jest.fn(async () => undefined),
      expire: jest.fn(async () => undefined)
    };
    const service = new CartService(store);

    await service.addItem('user-1', {
      productId: 'product-1',
      quantity: 2,
      price: 15,
      name: 'Mouse'
    });

    expect(store.hset).toHaveBeenCalledWith(
      'cart:user-1',
      'product-1',
      JSON.stringify({
        productId: 'product-1',
        quantity: 2,
        price: 15,
        name: 'Mouse'
      })
    );
    expect(store.expire).toHaveBeenCalledWith('cart:user-1', 604800);
  });

  it('returns parsed cart items', async () => {
    const store = {
      hgetall: jest.fn(async () => ({
        'product-1': JSON.stringify({
          productId: 'product-1',
          quantity: 1,
          price: 25,
          name: 'Keyboard'
        })
      })),
      hset: jest.fn(async () => undefined),
      hdel: jest.fn(async () => undefined),
      del: jest.fn(async () => undefined),
      expire: jest.fn(async () => undefined)
    };
    const service = new CartService(store);

    const result = await service.getCart('user-1');

    expect(result).toEqual([
      {
        productId: 'product-1',
        quantity: 1,
        price: 25,
        name: 'Keyboard'
      }
    ]);
  });

  it('removes and clears cart entries', async () => {
    const store = {
      hgetall: jest.fn(async () => ({})),
      hset: jest.fn(async () => undefined),
      hdel: jest.fn(async () => undefined),
      del: jest.fn(async () => undefined),
      expire: jest.fn(async () => undefined)
    };
    const service = new CartService(store);

    await service.removeItem('user-1', 'product-1');
    await service.clearCart('user-1');

    expect(store.hdel).toHaveBeenCalledWith('cart:user-1', 'product-1');
    expect(store.del).toHaveBeenCalledWith('cart:user-1');
  });
});
