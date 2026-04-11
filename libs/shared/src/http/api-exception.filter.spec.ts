import { BadRequestException } from '@nestjs/common';

import { ApiExceptionFilter } from './api-exception.filter';

describe('ApiExceptionFilter', () => {
  it('hides raw messages for unknown errors', () => {
    const filter = new ApiExceptionFilter();
    const json = jest.fn();
    const status = jest.fn(() => ({ json }));
    const host = {
      switchToHttp: () => ({
        getResponse: () => ({ status }),
        getRequest: () => ({ url: '/orders/checkout' })
      })
    };

    filter.catch(new Error('database password leaked'), host as never);

    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 500,
        message: 'Internal server error',
        path: '/orders/checkout'
      })
    );
  });

  it('preserves safe validation messages for request errors', () => {
    const filter = new ApiExceptionFilter();
    const json = jest.fn();
    const status = jest.fn(() => ({ json }));
    const host = {
      switchToHttp: () => ({
        getResponse: () => ({ status }),
        getRequest: () => ({ url: '/auth/register' })
      })
    };

    filter.catch(new BadRequestException(['Email must be valid']), host as never);

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 400,
        message: 'Email must be valid',
        path: '/auth/register'
      })
    );
  });
});
