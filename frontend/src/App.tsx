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
import { AppProvider, useAppState } from './state/AppState';

/* ── SVG icon helpers ──────────────────────────────────────── */
function IconShop() {
  return (
    <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9m5-9v9m4-9v9m4-9l2 9" />
    </svg>
  );
}

function IconCart() {
  return (
    <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9m5-9v9m4-9v9m4-9l2 9" />
    </svg>
  );
}

function IconSearch() {
  return (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <circle cx="11" cy="11" r="8" />
      <path strokeLinecap="round" d="M21 21l-4.35-4.35" />
    </svg>
  );
}

function IconUser() {
  return (
    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" />
    </svg>
  );
}

/* ── Public Header ─────────────────────────────────────────── */
function PublicHeader() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="header-logo" to="/">
          <div className="header-logo-icon">
            <IconShop />
          </div>
          <div className="header-logo-text">
            XBrain<span>Shop</span>
          </div>
        </Link>
        <div className="header-search">
          <input className="header-search-input" type="text" placeholder="Search products..." disabled />
          <button className="header-search-btn" aria-label="Search">
            <IconSearch />
          </button>
        </div>
        <div style={{ flex: 1 }} />
        <div className="header-auth-links">
          <Link className="header-auth-link" to="/login">Sign In</Link>
          <Link className="header-auth-link register" to="/register">Register</Link>
        </div>
      </div>
    </header>
  );
}

/* ── App Header ────────────────────────────────────────────── */
function AppHeader() {
  const { auth, cartItems, logout } = useAppState();
  const cartCount = cartItems.length;
  const initials = auth.name ? auth.name.slice(0, 2).toUpperCase() : auth.email.slice(0, 2).toUpperCase();

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="header-logo" to="/app">
          <div className="header-logo-icon">
            <IconShop />
          </div>
          <div className="header-logo-text">
            XBrain<span>Shop</span>
          </div>
        </Link>

        <div className="header-search">
          <input className="header-search-input" type="text" placeholder="Search products..." />
          <button className="header-search-btn" aria-label="Search">
            <IconSearch />
          </button>
        </div>

        <nav className="header-nav">
          <NavLink className={({ isActive }) => `header-nav-link${isActive ? ' active' : ''}`} to="/app/products" end={false}>
            Products
          </NavLink>
          <NavLink className={({ isActive }) => `header-nav-link${isActive ? ' active' : ''}`} to="/app/orders" end={false}>
            Orders
          </NavLink>
        </nav>

        <div className="header-actions">
          <NavLink className="cart-btn" to="/app/cart" aria-label={`Cart (${cartCount} items)`}>
            <IconCart />
            <span>Cart</span>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </NavLink>

          <div className="user-btn">
            <div className="user-avatar">{initials}</div>
            <span style={{ maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {auth.name || auth.email.split('@')[0]}
            </span>
          </div>

          <button className="logout-btn" onClick={logout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

/* ── Error Toast ───────────────────────────────────────────── */
function ErrorToast() {
  const { error, clearError } = useAppState();

  // Auto-dismiss after 4 s
  useEffect(() => {
    if (!error) return;
    const id = setTimeout(clearError, 4000);
    return () => clearTimeout(id);
  }, [error]);

  if (!error) return null;

  return (
    <div className="toast toast-error" role="alert" aria-live="assertive">
      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ flexShrink: 0 }}>
        <circle cx="12" cy="12" r="10" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01" />
      </svg>
      <span>{error}</span>
      <button className="toast-close" onClick={clearError} aria-label="Dismiss">×</button>
    </div>
  );
}

/* ── Shells ────────────────────────────────────────────────── */
function PublicShell() {
  return (
    <div className="public-shell">
      <PublicHeader />
      <Outlet />
      <ErrorToast />
    </div>
  );
}

function AppShell() {
  return (
    <>
      <AppHeader />
      <div className="page-content">
        <Outlet />
      </div>
      <ErrorToast />
    </>
  );
}

/* ── Guards ────────────────────────────────────────────────── */
function RequireAuth() {
  const { isAuthenticated } = useAppState();
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

function PublicOnlyRoute() {
  const { isAuthenticated } = useAppState();
  return isAuthenticated ? <Navigate to="/app" replace /> : <Outlet />;
}

/* ── Public Home ───────────────────────────────────────────── */
function PublicHomeRoute() {
  return (
    <>
      <section className="hero-section">
        <h1>Shop smarter, live better.</h1>
        <p>Discover thousands of products at unbeatable prices. Secure checkout with real-time saga tracking.</p>
        <div className="hero-actions">
          <Link className="hero-btn-primary" to="/login">Sign In</Link>
          <Link className="hero-btn-outline" to="/register">Create Account</Link>
        </div>
      </section>

      <div className="features-grid">
        <div className="feature-card">
          <div className="feature-icon">
            <svg width="26" height="26" fill="none" viewBox="0 0 24 24" stroke="#EE4D2D" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
            </svg>
          </div>
          <h3>Wide Selection</h3>
          <p>Browse our ever-growing catalog of quality products.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">
            <svg width="26" height="26" fill="none" viewBox="0 0 24 24" stroke="#EE4D2D" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3>Saga-Verified Orders</h3>
          <p>Every order runs through distributed choreography for reliability.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">
            <svg width="26" height="26" fill="none" viewBox="0 0 24 24" stroke="#EE4D2D" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h3>Fast Delivery</h3>
          <p>Inventory-checked, payment-secured, lightning-fast shipping.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">
            <svg width="26" height="26" fill="none" viewBox="0 0 24 24" stroke="#EE4D2D" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h3>Secure Payments</h3>
          <p>Outbox-pattern payment processing with automatic compensation.</p>
        </div>
      </div>
    </>
  );
}

/* ── Auth Routes ───────────────────────────────────────────── */
function LoginRoute() {
  const { auth, busy, error, clearError, setAuthField, login } = useAppState();
  const navigate = useNavigate();

  async function handleSubmit() {
    const success = await login();
    if (success) navigate('/app');
  }

  return (
    <LoginPage
      email={auth.email}
      password={auth.password}
      isBusy={busy}
      error={error}
      onEmailChange={(v) => { clearError(); setAuthField('email', v); }}
      onPasswordChange={(v) => { clearError(); setAuthField('password', v); }}
      onSubmit={() => void handleSubmit()}
    />
  );
}

function RegisterRoute() {
  const { auth, busy, error, clearError, setAuthField, register } = useAppState();
  const navigate = useNavigate();

  async function handleSubmit() {
    const success = await register();
    if (success) navigate('/app');
  }

  return (
    <RegisterPage
      name={auth.name}
      email={auth.email}
      password={auth.password}
      isBusy={busy}
      error={error}
      onNameChange={(v) => { clearError(); setAuthField('name', v); }}
      onEmailChange={(v) => { clearError(); setAuthField('email', v); }}
      onPasswordChange={(v) => { clearError(); setAuthField('password', v); }}
      onSubmit={() => void handleSubmit()}
    />
  );
}

/* ── Dashboard Home ────────────────────────────────────────── */
function DashboardHomeRoute() {
  const { latestOrderId, auth, cartItems } = useAppState();

  return (
    <div className="page-stack">
      {/* Promo banner */}
      <div className="promo-banner">
        <div className="promo-text">
          <h2>Welcome back, {auth.name || auth.email.split('@')[0]}!</h2>
          <p>Browse the latest products and complete your order with Saga choreography.</p>
        </div>
        <Link className="hero-btn-primary" to="/app/products">
          Shop Now
        </Link>
      </div>

      <div className="dashboard-grid">
        <Link className="dashboard-card" to="/app/products">
          <div className="dashboard-card-icon">
            <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
            </svg>
          </div>
          <h3>Browse Products</h3>
          <p>Explore the catalog and add items to your cart.</p>
        </Link>
        <Link className="dashboard-card" to="/app/cart">
          <div className="dashboard-card-icon">
            <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9m5-9v9m4-9v9m4-9l2 9" />
            </svg>
          </div>
          <h3>Your Cart</h3>
          <p>{cartItems.length > 0 ? `${cartItems.length} item(s) ready for checkout.` : 'Cart is empty.'}</p>
        </Link>
        <Link className="dashboard-card" to="/app/checkout">
          <div className="dashboard-card-icon">
            <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
          <h3>Checkout</h3>
          <p>Place your order and watch the saga run.</p>
        </Link>
        <Link className="dashboard-card" to={latestOrderId ? `/app/orders/${latestOrderId}` : '/app/orders'}>
          <div className="dashboard-card-icon">
            <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3>Track Orders</h3>
          <p>{latestOrderId ? 'View your latest order status.' : 'No orders yet.'}</p>
        </Link>
      </div>
    </div>
  );
}

/* ── Products Route ────────────────────────────────────────── */
function ProductsRoute() {
  const { addToCart, loadProducts, products } = useAppState();

  useEffect(() => {
    if (products.length === 0) void loadProducts();
  }, []);

  return (
    <ProductsPage
      products={products}
      onRefresh={() => void loadProducts()}
      onAddToCart={addToCart}
    />
  );
}

/* ── Cart Route ────────────────────────────────────────────── */
function CartRoute() {
  const { cartItems, clearCart, loadCart, removeFromCart } = useAppState();

  useEffect(() => { void loadCart(); }, []);

  return (
    <CartPage
      items={cartItems}
      onRefresh={() => void loadCart()}
      onRemove={(productId) => void removeFromCart(productId)}
      onClear={() => void clearCart()}
    />
  );
}

/* ── Checkout Route ────────────────────────────────────────── */
function CheckoutRoute() {
  const { busy, cartItems, checkout } = useAppState();
  const navigate = useNavigate();

  async function handleCheckout() {
    const orderId = await checkout();
    if (orderId) {
      // Fix: was '/orders/${orderId}' — must be '/app/orders/${orderId}'
      navigate(`/app/orders/${orderId}`);
    }
  }

  return (
    <CheckoutPage
      cartItems={cartItems}
      onCheckout={() => void handleCheckout()}
      isBusy={busy}
    />
  );
}

/* ── Orders Routes ─────────────────────────────────────────── */
function OrdersIndexRoute() {
  const { latestOrderId, order, fetchOrder } = useAppState();

  return (
    <OrdersPage
      order={order}
      onRefresh={latestOrderId ? () => void fetchOrder(latestOrderId) : () => Promise.resolve()}
    />
  );
}

function OrderDetailRoute() {
  const { fetchOrder, order } = useAppState();
  const { orderId = '' } = useParams();

  useEffect(() => {
    if (orderId) void fetchOrder(orderId);
  }, [orderId]);

  return (
    <OrdersPage
      order={order}
      onRefresh={() => void fetchOrder(orderId)}
    />
  );
}

function RootRedirect() {
  const { isAuthenticated } = useAppState();
  return <Navigate to={isAuthenticated ? '/app' : '/'} replace />;
}

/* ── Routes ────────────────────────────────────────────────── */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicShell />}>
        <Route element={<PublicOnlyRoute />}>
          <Route path="/" element={<PublicHomeRoute />} />
          <Route path="/login" element={<LoginRoute />} />
          <Route path="/register" element={<RegisterRoute />} />
        </Route>
      </Route>
      <Route element={<RequireAuth />}>
        <Route path="/app" element={<AppShell />}>
          <Route index element={<DashboardHomeRoute />} />
          <Route path="products" element={<ProductsRoute />} />
          <Route path="cart" element={<CartRoute />} />
          <Route path="checkout" element={<CheckoutRoute />} />
          <Route path="orders" element={<OrdersIndexRoute />} />
          <Route path="orders/:orderId" element={<OrderDetailRoute />} />
        </Route>
      </Route>
      <Route path="*" element={<RootRedirect />} />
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
