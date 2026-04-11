import { useEffect } from 'react';
import {
  BrowserRouter,
  Link,
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
  useNavigate,
  useParams
} from 'react-router-dom';

import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { LoginPage } from './pages/LoginPage';
import { OrdersPage } from './pages/OrdersPage';
import { ProductsPage } from './pages/ProductsPage';
import { RegisterPage } from './pages/RegisterPage';
import { formatTokenPreview } from './services/api';
import { AppProvider, useAppState } from './state/AppState';

function AppShell() {
  const { auth, isAuthenticated, latestOrderId, message } = useAppState();

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <span className="eyebrow">Xbrain Week 1</span>
          <h1>Ecommerce Choreography</h1>
        </div>
        <p className="lede">
          Navigate the auth, catalog, cart, checkout, and order services with real URL segments
          and stateful flows.
        </p>
        <nav className="nav-stack" aria-label="Primary">
          <NavLink className="nav-link" to="/login">
            Login
          </NavLink>
          <NavLink className="nav-link" to="/register">
            Register
          </NavLink>
          <NavLink className="nav-link" to="/products">
            Products
          </NavLink>
          <NavLink className="nav-link" to="/cart">
            Cart
          </NavLink>
          <NavLink className="nav-link" to="/checkout">
            Checkout
          </NavLink>
          <NavLink className="nav-link" to={latestOrderId ? `/orders/${latestOrderId}` : '/orders'}>
            Orders
          </NavLink>
        </nav>
        <div className="status-console">
          <span>System message</span>
          <strong>{message}</strong>
        </div>
        <div className="token-box">
          <span>JWT</span>
          <code>{formatTokenPreview(auth.token)}</code>
        </div>
        <div className="summary-card sidebar-summary">
          <span>Session</span>
          <strong>{isAuthenticated ? auth.email : 'Guest mode'}</strong>
        </div>
      </aside>
      <section className="content">
        <Outlet />
      </section>
    </main>
  );
}

function RequireAuth() {
  const { isAuthenticated } = useAppState();
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

function PublicOnlyRoute() {
  const { isAuthenticated } = useAppState();
  return isAuthenticated ? <Navigate to="/products" replace /> : <Outlet />;
}

function LoginRoute() {
  const { auth, busy, setAuthField, login } = useAppState();

  return (
    <div className="page-stack">
      <LoginPage
        email={auth.email}
        password={auth.password}
        isBusy={busy}
        onEmailChange={(email) => setAuthField('email', email)}
        onPasswordChange={(password) => setAuthField('password', password)}
        onSubmit={() => void login()}
      />
      <section className="panel auxiliary-panel">
        <span className="eyebrow">Identity</span>
        <h2>Need a new account?</h2>
        <p className="lede">
          Register a user first, then come back to this route and authenticate before browsing
          protected services.
        </p>
        <Link className="text-link" to="/register">
          Open /register
        </Link>
      </section>
    </div>
  );
}

function RegisterRoute() {
  const { auth, busy, setAuthField, register } = useAppState();

  return (
    <div className="page-stack">
      <RegisterPage
        name={auth.name}
        email={auth.email}
        password={auth.password}
        isBusy={busy}
        onNameChange={(name) => setAuthField('name', name)}
        onEmailChange={(email) => setAuthField('email', email)}
        onPasswordChange={(password) => setAuthField('password', password)}
        onSubmit={() => void register()}
      />
      <section className="panel auxiliary-panel">
        <span className="eyebrow">Route Map</span>
        <h2>Real entry points</h2>
        <p className="lede">
          After registration the app stores the returned token and redirects the authenticated
          session to the catalog at <code>/products</code>.
        </p>
        <div className="chip-row">
          <span className="route-chip">/login</span>
          <span className="route-chip">/register</span>
          <span className="route-chip">/products</span>
        </div>
      </section>
    </div>
  );
}

function ProductsRoute() {
  const { addToCart, loadProducts, products } = useAppState();

  useEffect(() => {
    if (products.length === 0) {
      void loadProducts();
    }
  }, []);

  return (
    <div className="page-stack">
      <section className="panel route-banner">
        <span className="eyebrow">Catalog Route</span>
        <h2>/products</h2>
        <p className="lede">
          Browse product-service data, refresh the cache-backed list, and push line items into the
          Redis cart.
        </p>
      </section>
      <ProductsPage products={products} onRefresh={() => void loadProducts()} onAddToCart={addToCart} />
    </div>
  );
}

function CartRoute() {
  const { cartItems, clearCart, loadCart, removeFromCart } = useAppState();

  useEffect(() => {
    void loadCart();
  }, []);

  return (
    <div className="page-stack">
      <CartPage
        items={cartItems}
        onRefresh={() => void loadCart()}
        onRemove={(productId) => void removeFromCart(productId)}
        onClear={() => void clearCart()}
      />
      <section className="panel auxiliary-panel">
        <span className="eyebrow">Next Hop</span>
        <h2>Ready for checkout?</h2>
        <p className="lede">
          Review line items here, then move to <code>/checkout</code> to emit <code>ORDER_CREATED</code>.
        </p>
        <Link className="text-link" to="/checkout">
          Open /checkout
        </Link>
      </section>
    </div>
  );
}

function CheckoutRoute() {
  const { busy, cartItems, checkout } = useAppState();
  const navigate = useNavigate();
  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  async function handleCheckout() {
    const orderId = await checkout();
    if (orderId) {
      navigate(`/orders/${orderId}`);
    }
  }

  return (
    <div className="grid-two route-grid">
      <section className="panel">
        <div className="section-heading">
          <span className="eyebrow">Cart Snapshot</span>
          <h2>Checkout payload</h2>
        </div>
        <div className="stack">
          {cartItems.length === 0 ? (
            <p className="lede">Your cart is empty. Add products before starting the saga.</p>
          ) : (
            cartItems.map((item) => (
              <div className="line-item" key={item.productId}>
                <div>
                  <strong>{item.name}</strong>
                  <span>
                    Qty {item.quantity} x ${item.price.toFixed(2)}
                  </span>
                </div>
                <strong>${(item.price * item.quantity).toFixed(2)}</strong>
              </div>
            ))
          )}
        </div>
        <div className="summary-card">
          <span>Total</span>
          <strong>${total.toFixed(2)}</strong>
        </div>
      </section>
      <CheckoutPage
        onCheckout={() => void handleCheckout()}
        isBusy={busy}
        canCheckout={cartItems.length > 0}
      />
    </div>
  );
}

function OrdersIndexRoute() {
  const { latestOrderId, order } = useAppState();

  return (
    <div className="page-stack">
      <OrdersPage order={order} onRefresh={() => Promise.resolve()} />
      <section className="panel auxiliary-panel">
        <span className="eyebrow">Direct Link</span>
        <h2>Order detail URL</h2>
        <p className="lede">
          Every checkout redirects to a dedicated order detail route so you can poll the latest saga
          state at a stable URL.
        </p>
        {latestOrderId ? (
          <Link className="text-link" to={`/orders/${latestOrderId}`}>
            Open /orders/{latestOrderId}
          </Link>
        ) : (
          <span className="route-chip">No order captured yet</span>
        )}
      </section>
    </div>
  );
}

function OrderDetailRoute() {
  const { fetchOrder, order } = useAppState();
  const { orderId = '' } = useParams();

  useEffect(() => {
    if (orderId) {
      void fetchOrder(orderId);
    }
  }, [orderId]);

  return (
    <div className="page-stack">
      <section className="panel route-banner">
        <span className="eyebrow">Order Detail</span>
        <h2>/orders/{orderId}</h2>
        <p className="lede">
          Poll the order-service until the choreography settles at <code>CONFIRMED</code> or
          compensates to <code>CANCELLED</code>.
        </p>
      </section>
      <OrdersPage order={order} onRefresh={() => void fetchOrder(orderId)} />
    </div>
  );
}

function RootRedirect() {
  const { isAuthenticated } = useAppState();
  return <Navigate to={isAuthenticated ? '/products' : '/login'} replace />;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<RootRedirect />} />
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginRoute />} />
          <Route path="/register" element={<RegisterRoute />} />
        </Route>
        <Route element={<RequireAuth />}>
          <Route path="/products" element={<ProductsRoute />} />
          <Route path="/cart" element={<CartRoute />} />
          <Route path="/checkout" element={<CheckoutRoute />} />
          <Route path="/orders" element={<OrdersIndexRoute />} />
          <Route path="/orders/:orderId" element={<OrderDetailRoute />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
