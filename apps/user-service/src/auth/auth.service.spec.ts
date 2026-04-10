import { AuthService } from './auth.service';

describe('AuthService', () => {
  it('registers a user with a hashed password and returns a signed token', async () => {
    const users = {
      findByEmail: jest.fn(async () => null),
      createUser: jest.fn(async (input) => ({
        id: 'user-1',
        createdAt: new Date('2026-04-11T00:00:00.000Z'),
        ...input
      }))
    };
    const hasher = {
      hash: jest.fn(async (value: string) => `hashed:${value}`),
      compare: jest.fn(async () => true)
    };
    const tokenService = {
      sign: jest.fn(() => 'jwt-token')
    };

    const service = new AuthService(users, hasher, tokenService);

    const result = await service.register({
      email: 'john@example.com',
      password: 'secret',
      name: 'John'
    });

    expect(users.createUser).toHaveBeenCalledWith({
      email: 'john@example.com',
      passwordHash: 'hashed:secret',
      name: 'John'
    });
    expect(result).toEqual({
      accessToken: 'jwt-token',
      user: {
        id: 'user-1',
        email: 'john@example.com',
        name: 'John'
      }
    });
  });

  it('logs in an existing user when credentials are valid', async () => {
    const users = {
      findByEmail: jest.fn(async () => ({
        id: 'user-1',
        email: 'john@example.com',
        passwordHash: 'hashed:secret',
        name: 'John',
        createdAt: new Date('2026-04-11T00:00:00.000Z')
      })),
      createUser: jest.fn()
    };
    const hasher = {
      hash: jest.fn(),
      compare: jest.fn(async () => true)
    };
    const tokenService = {
      sign: jest.fn(() => 'jwt-token')
    };

    const service = new AuthService(users, hasher, tokenService);

    const result = await service.login({
      email: 'john@example.com',
      password: 'secret'
    });

    expect(result.accessToken).toBe('jwt-token');
    expect(hasher.compare).toHaveBeenCalledWith('secret', 'hashed:secret');
  });

  it('rejects login when the password is invalid', async () => {
    const users = {
      findByEmail: jest.fn(async () => ({
        id: 'user-1',
        email: 'john@example.com',
        passwordHash: 'hashed:secret',
        name: 'John',
        createdAt: new Date('2026-04-11T00:00:00.000Z')
      })),
      createUser: jest.fn()
    };
    const hasher = {
      hash: jest.fn(),
      compare: jest.fn(async () => false)
    };
    const tokenService = {
      sign: jest.fn()
    };

    const service = new AuthService(users, hasher, tokenService);

    await expect(
      service.login({
        email: 'john@example.com',
        password: 'wrong'
      })
    ).rejects.toThrow('Invalid credentials');
  });
});
