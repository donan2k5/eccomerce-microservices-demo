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
        password: '',
        token: initialAuthToken,
        userId: 'user-uuid-001'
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

  it('renders the public home page for guests on /', async () => {
    renderApp('/');

    expect(await screen.findByRole('heading', { name: /shop smarter, live better/i })).toBeVisible();
    expect(screen.getByText(/discover thousands of products/i)).toBeVisible();
  });

  it('redirects guests to the login page for protected routes', async () => {
    renderApp('/app/cart');

    expect(await screen.findByRole('heading', { name: /sign in to xbrain shop/i })).toBeVisible();
  });

  it('renders the register page on /register', async () => {
    renderApp('/register');

    expect(await screen.findByRole('heading', { name: /create your account/i })).toBeVisible();
  });

  it('renders product catalog on /app/products when authenticated', async () => {
    renderApp('/app/products', 'token-123');

    expect(await screen.findByRole('heading', { name: /all products/i })).toBeVisible();
    expect(await screen.findByText('SQS Sneakers')).toBeVisible();
  });
});
