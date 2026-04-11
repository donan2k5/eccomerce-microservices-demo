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
};

type AppProviderProps = PropsWithChildren<{
  initialAuth?: AuthState;
}>;

type AppStateContextValue = {
  auth: AuthState;
  busy: boolean;
  cartItems: CartItemView[];
  isAuthenticated: boolean;
  latestOrderId: string;
  message: string;
  order: OrderView | null;
  products: ProductView[];
  setAuthField: (field: AuthField, value: string) => void;
  register: () => Promise<void>;
  login: () => Promise<void>;
  loadProducts: () => Promise<void>;
  addToCart: (product: ProductView) => Promise<void>;
  loadCart: () => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  checkout: () => Promise<string | null>;
  fetchOrder: (orderId: string) => Promise<void>;
};

const USER_ID = 'demo-user';

const AppStateContext = createContext<AppStateContextValue | null>(null);

function fallbackAuth(): AuthState {
  return {
    name: '',
    email: 'john@example.com',
    password: 'secret',
    token: ''
  };
}

export function AppProvider(props: AppProviderProps) {
  const initialAuth = props.initialAuth;
  const [auth, setAuth] = useState<AuthState>(() => {
    if (initialAuth) {
      return initialAuth;
    }

    const persisted = readClientState();
    return {
      name: persisted.auth?.name ?? fallbackAuth().name,
      email: persisted.auth?.email ?? fallbackAuth().email,
      password: fallbackAuth().password,
      token: ''
    };
  });
  const [products, setProducts] = useState<ProductView[]>([]);
  const [cartItems, setCartItems] = useState<CartItemView[]>([]);
  const [order, setOrder] = useState<OrderView | null>(null);
  const [latestOrderId, setLatestOrderId] = useState(() => readClientState().latestOrderId ?? '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('System ready.');

  useEffect(() => {
    writeClientState({
      auth: {
        name: auth.name,
        email: auth.email
      },
      latestOrderId
    });
  }, [auth.email, auth.name, latestOrderId]);

  useEffect(() => {
    setAccessToken(auth.token);
  }, [auth.token]);

  async function runSafely<T>(action: () => Promise<T>, fallback: T): Promise<T> {
    try {
      return await action();
    } catch (error) {
      const safeError = createApiError(error);
      setMessage(safeError.message);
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
    setAuth((current) => ({ ...current, [field]: value }));
  }

  async function register() {
    return runBusy(async () => {
      const response = await userApi.post('/auth/register', {
        name: auth.name,
        email: auth.email,
        password: auth.password
      });
      setAuth((current) => ({
        ...current,
        password: '',
        token: response.data.accessToken
      }));
      setMessage('Registered user and stored the session in memory.');
    }, undefined);
  }

  async function login() {
    return runBusy(async () => {
      const response = await userApi.post('/auth/login', {
        email: auth.email,
        password: auth.password
      });
      setAuth((current) => ({
        ...current,
        password: '',
        token: response.data.accessToken
      }));
      setMessage('Logged in successfully.');
    }, undefined);
  }

  async function loadProducts() {
    return runSafely(async () => {
      const response = await productApi.get('/products');
      setProducts(response.data);
      setMessage('Loaded products from product-service.');
    }, undefined);
  }

  async function addToCart(product: ProductView) {
    return runBusy(async () => {
      await cartApi.post(`/cart/${USER_ID}/items`, {
        productId: product.id,
        quantity: 1,
        price: product.price,
        name: product.name
      });
      setMessage(`Added ${product.name} to cart.`);
      await loadCart();
    }, undefined);
  }

  async function loadCart() {
    return runSafely(async () => {
      const response = await cartApi.get(`/cart/${USER_ID}`);
      setCartItems(response.data);
      setMessage('Loaded cart from cart-service.');
    }, undefined);
  }

  async function removeFromCart(productId: string) {
    return runBusy(async () => {
      await cartApi.delete(`/cart/${USER_ID}/items/${productId}`);
      await loadCart();
    }, undefined);
  }

  async function clearCart() {
    return runBusy(async () => {
      await cartApi.delete(`/cart/${USER_ID}`);
      setCartItems([]);
      setMessage('Cleared cart.');
    }, undefined);
  }

  async function checkout() {
    if (cartItems.length === 0) {
      setMessage('Cart is empty. Add products before checkout.');
      return null;
    }

    return runBusy(async () => {
      const response = await orderApi.post('/orders/checkout', {
        userId: USER_ID,
        items: cartItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity
        }))
      });
      const createdOrder = {
        id: response.data.orderId,
        userId: USER_ID,
        total: cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
        status: response.data.status
      } satisfies OrderView;
      setOrder(createdOrder);
      setLatestOrderId(createdOrder.id);
      setMessage('Checkout submitted. Poll order state to watch saga progress.');
      return createdOrder.id;
    }, null);
  }

  async function fetchOrder(orderId: string) {
    if (!orderId) {
      setMessage('No order to poll yet.');
      return;
    }

    return runSafely(async () => {
      const response = await orderApi.get(`/orders/${orderId}`);
      setOrder(response.data);
      setLatestOrderId(response.data.id);
      setMessage(`Order status is ${response.data.status}.`);
    }, undefined);
  }

  return (
    <AppStateContext.Provider
      value={{
        auth,
        busy,
        cartItems,
        isAuthenticated: Boolean(auth.token),
        latestOrderId,
        message,
        order,
        products,
        setAuthField,
        register,
        login,
        loadProducts,
        addToCart,
        loadCart,
        removeFromCart,
        clearCart,
        checkout,
        fetchOrder
      }}
    >
      {props.children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used within AppProvider');
  }

  return context;
}
