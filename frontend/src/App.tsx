import { useState } from 'react';

import { cartApi, orderApi, productApi, userApi } from './services/api';
import { CartPage, type CartItemView } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { LoginPage } from './pages/LoginPage';
import { OrdersPage, type OrderView } from './pages/OrdersPage';
import { ProductsPage, type ProductView } from './pages/ProductsPage';
import { RegisterPage } from './pages/RegisterPage';

export default function App() {
  const [auth, setAuth] = useState({
    name: '',
    email: 'john@example.com',
    password: 'secret',
    token: ''
  });
  const [products, setProducts] = useState<ProductView[]>([]);
  const [cartItems, setCartItems] = useState<CartItemView[]>([]);
  const [order, setOrder] = useState<OrderView | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('System ready.');

  const userId = 'demo-user';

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
    await cartApi.post(`/cart/${userId}/items`, {
      productId: product.id,
      quantity: 1,
      price: product.price,
      name: product.name
    });
    setMessage(`Added ${product.name} to cart.`);
    await loadCart();
  }

  async function loadCart() {
    const response = await cartApi.get(`/cart/${userId}`);
    setCartItems(response.data);
    setMessage('Loaded cart from cart-service.');
  }

  async function removeFromCart(productId: string) {
    await cartApi.delete(`/cart/${userId}/items/${productId}`);
    await loadCart();
  }

  async function clearCart() {
    await cartApi.delete(`/cart/${userId}`);
    setCartItems([]);
    setMessage('Cleared cart.');
  }

  async function checkout() {
    setBusy(true);
    try {
      const response = await orderApi.post('/orders/checkout', {
        userId,
        items: cartItems
      });
      const orderId = response.data.orderId;
      setOrder({
        id: orderId,
        userId,
        total: cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
        status: response.data.status
      });
      setMessage('Checkout submitted. Poll order state to watch saga progress.');
    } finally {
      setBusy(false);
    }
  }

  async function pollOrder() {
    if (!order?.id) {
      setMessage('No order to poll yet.');
      return;
    }

    const response = await orderApi.get(`/orders/${order.id}`);
    setOrder(response.data);
    setMessage(`Order status is ${response.data.status}.`);
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <span className="eyebrow">Xbrain Week 1</span>
          <h1>Ecommerce Choreography</h1>
        </div>
        <p className="lede">
          A compact cockpit for exploring user, product, cart, order, inventory, payment, and
          image services.
        </p>
        <div className="status-console">
          <span>System message</span>
          <strong>{message}</strong>
        </div>
        <div className="token-box">
          <span>JWT</span>
          <code>{auth.token || 'No token yet'}</code>
        </div>
      </aside>
      <section className="content">
        <LoginPage
          email={auth.email}
          password={auth.password}
          onEmailChange={(email) => setAuth((current) => ({ ...current, email }))}
          onPasswordChange={(password) => setAuth((current) => ({ ...current, password }))}
          onSubmit={login}
        />
        <div className="grid-two">
          <RegisterPage
            name={auth.name}
            email={auth.email}
            password={auth.password}
            onNameChange={(name) => setAuth((current) => ({ ...current, name }))}
            onEmailChange={(email) => setAuth((current) => ({ ...current, email }))}
            onPasswordChange={(password) => setAuth((current) => ({ ...current, password }))}
            onSubmit={register}
          />
          <CheckoutPage onCheckout={checkout} isBusy={busy} />
        </div>
        <ProductsPage products={products} onRefresh={loadProducts} onAddToCart={addToCart} />
        <div className="grid-two">
          <CartPage
            items={cartItems}
            onRefresh={loadCart}
            onRemove={removeFromCart}
            onClear={clearCart}
          />
          <OrdersPage order={order} onRefresh={pollOrder} />
        </div>
      </section>
    </main>
  );
}
