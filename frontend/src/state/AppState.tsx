import {
  createContext,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren
} from 'react';

import type { CartItemView } from '../pages/CartPage';
import type { OrderView } from '../pages/OrdersPage';
import type { ProductView } from '../pages/ProductsPage';
import { cartApi, createApiError, orderApi, productApi, setAccessToken, userApi } from '../services/api';
import { readClientState, writeClientState } from './auth-storage';

type AuthField = 'name' | 'email' | 'password';

type AuthState = {
  name: string;
  email: string;
  password: string;
  token: string;
  userId: string;
};

type AppProviderProps = PropsWithChildren<{
  initialAuth?: AuthState;
}>;

type AppStateContextValue = {
  auth: AuthState;
  busy: boolean;
  cartItems: CartItemView[];
  error: string;
  isAuthenticated: boolean;
  latestOrderId: string;
  message: string;
  order: OrderView | null;
  products: ProductView[];
  clearError: () => void;
  setAuthField: (field: AuthField, value: string) => void;
  register: () => Promise<boolean>;
  login: () => Promise<boolean>;
  logout: () => void;
  loadProducts: () => Promise<void>;
  addToCart: (product: ProductView) => Promise<void>;
  loadCart: () => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  checkout: () => Promise<string | null>;
  fetchOrder: (orderId: string) => Promise<void>;
};

/** Decode the `sub` claim (userId UUID) from a JWT without a library. */
function decodeJwtUserId(token: string): string {
  try {
    const payload = JSON.parse(atob(token.split('.')[1])) as Record<string, unknown>;
    return typeof payload.sub === 'string' ? payload.sub : '';
  } catch {
    return '';
  }
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

function fallbackAuth(): AuthState {
  return { name: '', email: '', password: '', token: '', userId: '' };
}

export function AppProvider(props: AppProviderProps) {
  const [auth, setAuth] = useState<AuthState>(() => {
    if (props.initialAuth) return props.initialAuth;
    const persisted = readClientState();
    return {
      name: persisted.auth?.name ?? '',
      email: persisted.auth?.email ?? '',
      password: '',
      token: persisted.auth?.token ?? '',
      userId: persisted.auth?.userId ?? ''
    };
  });

  const [products, setProducts] = useState<ProductView[]>([]);
  const [cartItems, setCartItems] = useState<CartItemView[]>([]);
  const [order, setOrder] = useState<OrderView | null>(null);
  const [latestOrderId, setLatestOrderId] = useState(() => readClientState().latestOrderId ?? '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('System ready.');
  const [error, setError] = useState('');

  // Persist auth fields (token included so session survives page refresh)
  useEffect(() => {
    writeClientState({
      auth: { name: auth.name, email: auth.email, userId: auth.userId, token: auth.token },
      latestOrderId
    });
  }, [auth.email, auth.name, auth.userId, auth.token, latestOrderId]);

  // Keep axios auth header in sync
  useEffect(() => { setAccessToken(auth.token); }, [auth.token]);

  function clearError() { setError(''); }

  async function runSafely<T>(action: () => Promise<T>, fallback: T): Promise<T> {
    try {
      setError('');
      return await action();
    } catch (err) {
      const msg = createApiError(err).message;
      setMessage(msg);
      setError(msg);
      return fallback;
    }
  }

  async function runBusy<T>(action: () => Promise<T>, fallback: T): Promise<T> {
    setBusy(true);
    try {
      return await runSafely(action, fallback);
    } finally {
      setBusy(false);
    }
  }

  function setAuthField(field: AuthField, value: string) {
    setAuth((cur) => ({ ...cur, [field]: value }));
  }

  async function register() {
    return runBusy(async () => {
      const res = await userApi.post('/auth/register', {
        name: auth.name,
        email: auth.email,
        password: auth.password
      });
      const token: string = res.data.accessToken;
      const userId = decodeJwtUserId(token);
      setAuth((cur) => ({ ...cur, password: '', token, userId }));
      setMessage('Registration successful.');
      return true;
    }, false);
  }

  async function login() {
    return runBusy(async () => {
      const res = await userApi.post('/auth/login', {
        email: auth.email,
        password: auth.password
      });
      const token: string = res.data.accessToken;
      const userId = decodeJwtUserId(token);
      setAuth((cur) => ({ ...cur, password: '', token, userId }));
      setMessage('Login successful.');
      return true;
    }, false);
  }

  function logout() {
    setAuth(fallbackAuth());
    setAccessToken('');
    setCartItems([]);
    setOrder(null);
    setLatestOrderId('');
    setMessage('Logged out.');
  }

  async function loadProducts() {
    return runSafely(async () => {
      const res = await productApi.get('/products');
      setProducts(res.data);
      setMessage('Products loaded.');
    }, undefined);
  }

  async function addToCart(product: ProductView) {
    const userId = auth.userId || auth.email;
    return runBusy(async () => {
      await cartApi.post(`/cart/${userId}/items`, {
        productId: product.id,
        quantity: 1,
        price: product.price,
        name: product.name
      });
      setMessage(`Added "${product.name}" to cart.`);
      await loadCart();
    }, undefined);
  }

  async function loadCart() {
    const userId = auth.userId || auth.email;
    return runSafely(async () => {
      const res = await cartApi.get(`/cart/${userId}`);
      setCartItems(res.data);
    }, undefined);
  }

  async function removeFromCart(productId: string) {
    const userId = auth.userId || auth.email;
    return runBusy(async () => {
      await cartApi.delete(`/cart/${userId}/items/${productId}`);
      await loadCart();
    }, undefined);
  }

  async function clearCart() {
    const userId = auth.userId || auth.email;
    return runBusy(async () => {
      await cartApi.delete(`/cart/${userId}`);
      setCartItems([]);
      setMessage('Cart cleared.');
    }, undefined);
  }

  async function checkout() {
    if (cartItems.length === 0) {
      setMessage('Cart is empty.');
      return null;
    }
    const userId = auth.userId || auth.email;
    return runBusy(async () => {
      const res = await orderApi.post('/orders/checkout', {
        userId,
        items: cartItems.map((i) => ({ productId: i.productId, quantity: i.quantity }))
      });
      const createdOrder: OrderView = {
        id: res.data.orderId,
        userId,
        total: cartItems.reduce((s, i) => s + Number(i.price) * i.quantity, 0),
        status: res.data.status
      };
      setOrder(createdOrder);
      setLatestOrderId(createdOrder.id);
      setMessage('Order submitted — tracking saga...');
      return createdOrder.id;
    }, null);
  }

  async function fetchOrder(orderId: string) {
    if (!orderId) { setMessage('No order to poll.'); return; }
    return runSafely(async () => {
      const res = await orderApi.get(`/orders/${orderId}`);
      setOrder(res.data);
      setLatestOrderId(res.data.id);
      setMessage(`Order status: ${res.data.status}`);
    }, undefined);
  }

  return (
    <AppStateContext.Provider
      value={{
        auth, busy, cartItems,
        error, clearError,
        isAuthenticated: Boolean(auth.token),
        latestOrderId, message, order, products,
        setAuthField, register, login, logout,
        loadProducts, addToCart, loadCart,
        removeFromCart, clearCart, checkout, fetchOrder
      }}
    >
      {props.children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppProvider');
  return ctx;
}
