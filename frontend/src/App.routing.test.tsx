import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AppProvider } from './state/AppState';
import { AppRoutes } from './App';

vi.mock('./services/api', () => ({
  createApiError: vi.fn((error) => error),
  cartApi: {
    get: vi.fn().mockResolvedValue({ data: [] }),
    post: vi.fn().mockResolvedValue({ data: {} }),
    delete: vi.fn().mockResolvedValue({ data: {} })
  },
  formatTokenPreview: vi.fn((token: string) => (token ? 'mocked-token' : 'No active token')),
  orderApi: {
    get: vi.fn().mockResolvedValue({
      data: {
        id: 'ord-001',
        userId: 'demo-user',
        total: 120,
        status: 'PENDING'
      }
    }),
    post: vi.fn().mockResolvedValue({
      data: {
        orderId: 'ord-001',
        status: 'PENDING'
      }
    })
  },
  productApi: {
    get: vi.fn().mockResolvedValue({
      data: [
        {
          id: 'prod-1',
          name: 'SQS Sneakers',
          description: 'Demo product',
          price: 120,
          imageUrl: 'https://example.com/image.jpg'
        }
      ]
    })
  },
  userApi: {
    post: vi.fn().mockResolvedValue({
      data: {
        accessToken: 'token-123'
      }
    })
  },
  setAccessToken: vi.fn()
}));

function renderApp(path: string, initialAuthToken = '') {
  return render(
    <AppProvider
      initialAuth={{
        name: 'Demo User',
        email: 'john@example.com',
        password: 'secret',
        token: initialAuthToken
      }}
    >
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </AppProvider>
  );
}

describe('frontend routing', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('redirects guests to the login page for protected routes', async () => {
    renderApp('/cart');

    expect(await screen.findByRole('heading', { name: /sign in to orchestrate/i })).toBeVisible();
    expect(screen.getByText(/authenticate, browse catalog data/i)).toBeVisible();
  });

  it('renders the register page on /register', async () => {
    renderApp('/register');

    expect(await screen.findByRole('heading', { name: /create account/i })).toBeVisible();
  });

  it('renders product catalog on /products when authenticated', async () => {
    renderApp('/products', 'token-123');

    expect(await screen.findByRole('heading', { name: /^Products$/i })).toBeVisible();
    expect(await screen.findByText('SQS Sneakers')).toBeVisible();
  });
});
