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
import { cartApi, orderApi, productApi, userApi } from '../services/api';

type AuthField = 'name' | 'email' | 'password';

type AuthState = {
  name: string;
  email: string;
  password: string;
  token: string;
};

type PersistedState = {
  auth?: AuthState;
  latestOrderId?: string;
};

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

const STORAGE_KEY = 'xbrain-state';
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

function getPersistedState(): PersistedState {
  if (typeof window === 'undefined') {
    return {};
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return {};
  }

  try {
    return JSON.parse(raw) as PersistedState;
  } catch {
    return {};
  }
}

export function AppProvider(props: PropsWithChildren) {
  const [auth, setAuth] = useState<AuthState>(() => {
    const persisted = getPersistedState();
    return {
      name: persisted.auth?.name ?? fallbackAuth().name,
      email: persisted.auth?.email ?? fallbackAuth().email,
      password: persisted.auth?.password ?? fallbackAuth().password,
      token: persisted.auth?.token ?? fallbackAuth().token
    };
  });
  const [products, setProducts] = useState<ProductView[]>([]);
  const [cartItems, setCartItems] = useState<CartItemView[]>([]);
  const [order, setOrder] = useState<OrderView | null>(null);
  const [latestOrderId, setLatestOrderId] = useState(() => getPersistedState().latestOrderId ?? '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('System ready.');

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        auth,
        latestOrderId
      } satisfies PersistedState)
    );
  }, [auth, latestOrderId]);

  function setAuthField(field: AuthField, value: string) {
    setAuth((current) => ({ ...current, [field]: value }));
  }

  async function register() {
    const response = await userApi.post('/auth/register', {
      name: auth.name,
      email: auth.email,
      password: auth.password
    });
    setAuth((current) => ({ ...current, token: response.data.accessToken }));
    setMessage('Registered user and stored access token.');
  }

  async function login() {
    const response = await userApi.post('/auth/login', {
      email: auth.email,
      password: auth.password
    });
    setAuth((current) => ({ ...current, token: response.data.accessToken }));
    setMessage('Logged in successfully.');
  }

  async function loadProducts() {
    const response = await productApi.get('/products');
    setProducts(response.data);
    setMessage('Loaded products from product-service.');
  }

  async function addToCart(product: ProductView) {
    await cartApi.post(`/cart/${USER_ID}/items`, {
      productId: product.id,
      quantity: 1,
      price: product.price,
      name: product.name
    });
    setMessage(`Added ${product.name} to cart.`);
    await loadCart();
  }

  async function loadCart() {
    const response = await cartApi.get(`/cart/${USER_ID}`);
    setCartItems(response.data);
    setMessage('Loaded cart from cart-service.');
  }

  async function removeFromCart(productId: string) {
    await cartApi.delete(`/cart/${USER_ID}/items/${productId}`);
    await loadCart();
  }

  async function clearCart() {
    await cartApi.delete(`/cart/${USER_ID}`);
    setCartItems([]);
    setMessage('Cleared cart.');
  }

  async function checkout() {
    if (cartItems.length === 0) {
      setMessage('Cart is empty. Add products before checkout.');
      return null;
    }

    setBusy(true);
    try {
      const response = await orderApi.post('/orders/checkout', {
        userId: USER_ID,
        items: cartItems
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
    } finally {
      setBusy(false);
    }
  }

  async function fetchOrder(orderId: string) {
    if (!orderId) {
      setMessage('No order to poll yet.');
      return;
    }

    const response = await orderApi.get(`/orders/${orderId}`);
    setOrder(response.data);
    setLatestOrderId(response.data.id);
    setMessage(`Order status is ${response.data.status}.`);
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
