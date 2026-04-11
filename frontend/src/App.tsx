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

/* ── Icons ─────────────────────────────────────────────────── */
function IconSearch() {
  return (
    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <circle cx="11" cy="11" r="8" />
      <path strokeLinecap="round" d="M21 21l-4.35-4.35" />
    </svg>
  );
}
function IconCart() {
  return (
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9m5-9v9m4-9v9m4-9l2 9" />
    </svg>
  );
}
function IconBox() {
  return (
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
    </svg>
  );
}
function IconOrders() {
  return (
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  );
}
function IconShopLogo() {
  return (
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#fff" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
    </svg>
  );
}
function IconCheck() {
  return (
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  );
}

/* ── Public Header ─────────────────────────────────────────── */
function PublicHeader() {
  return (
    <header className="site-header">
      <div className="header-top">
        <Link className="header-logo" to="/">
          <div className="logo-box">
            <IconShopLogo />
          </div>
          <div className="logo-text">XBrain<span>Shop</span></div>
        </Link>
        <div className="header-search">
          <input className="header-search-input" type="text" placeholder="Search products..." disabled aria-label="Search" />
          <button className="header-search-btn" aria-label="Search">
            <IconSearch />
          </button>
        </div>
        <div className="header-auth" style={{ marginLeft: 'auto' }}>
          <Link className="header-auth-link" to="/login">Sign In</Link>
          <Link className="header-auth-link primary" to="/register">Register</Link>
        </div>
      </div>
    </header>
  );
}

/* ── App Header ────────────────────────────────────────────── */
function AppHeader() {
  const { auth, cartItems, logout } = useAppState();
  const cartCount = cartItems.length;
  const initials = (auth.name || auth.email).slice(0, 2).toUpperCase();
  const displayName = auth.name || auth.email.split('@')[0];

  return (
    <header className="site-header">
      <div className="header-top">
        <Link className="header-logo" to="/app">
          <div className="logo-box">
            <IconShopLogo />
          </div>
          <div className="logo-text">XBrain<span>Shop</span></div>
        </Link>

        <div className="header-search">
          <input className="header-search-input" type="text" placeholder="Search products..." aria-label="Search" />
          <button className="header-search-btn" aria-label="Search">
            <IconSearch />
          </button>
        </div>

        <nav className="header-nav">
          <NavLink
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            to="/app/products"
          >
            <IconBox />
            <span>Products</span>
          </NavLink>

          <NavLink
            className={({ isActive }) => `nav-link nav-cart${isActive ? ' active' : ''}`}
            to="/app/cart"
          >
            <IconCart />
            <span>Cart</span>
            {cartCount > 0 && (
              <span className="nav-cart-badge" aria-label={`${cartCount} items in cart`}>{cartCount}</span>
            )}
          </NavLink>

          <NavLink
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            to="/app/orders"
          >
            <IconOrders />
            <span>Orders</span>
          </NavLink>
        </nav>

        <div className="header-user">
          <div className="user-avatar">{initials}</div>
          <span style={{ maxWidth: 90, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {displayName}
          </span>
        </div>

        <button className="header-logout" onClick={logout}>
          Logout
        </button>
      </div>
    </header>
  );
}

/* ── Error Toast ───────────────────────────────────────────── */
function ErrorToast() {
  const { error, clearError } = useAppState();

  useEffect(() => {
    if (!error) return;
    const id = setTimeout(clearError, 4500);
    return () => clearTimeout(id);
  }, [error]);

  if (!error) return null;

  return (
    <div className="toast toast-error" role="alert" aria-live="assertive">
      <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ flexShrink: 0 }}>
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
    <div className="public-layout">
      <PublicHeader />
      <Outlet />
      <ErrorToast />
    </div>
  );
}

function AppShell() {
  return (
    <div className="app-layout">
      <AppHeader />
      <div className="app-content">
        <Outlet />
      </div>
      <ErrorToast />
    </div>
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
      {/* Hero */}
      <section className="hero">
        <div className="hero-eyebrow">
          <svg width="12" height="12" fill="#fff" viewBox="0 0 24 24">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
          </svg>
          New arrivals every week
        </div>
        <h1>Shop Smarter,<br />Live Better.</h1>
        <p>
          Discover thousands of products at unbeatable prices.
          Every checkout runs through a real distributed saga.
        </p>
        <div className="hero-cta">
          <Link className="btn btn-white btn-lg" to="/login">Start Shopping</Link>
          <Link className="btn btn-lg" to="/register"
            style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', borderColor: 'rgba(255,255,255,0.4)' }}>
            Create Account
          </Link>
        </div>
      </section>

      {/* Trust bar */}
      <div className="trust-bar">
        <div className="trust-bar-inner">
          <div className="trust-item">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="var(--brand)" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8" />
            </svg>
            <span>Free Shipping</span>
          </div>
          <div className="trust-item">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="var(--brand)" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Saga-Verified Orders</span>
          </div>
          <div className="trust-item">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="var(--brand)" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <span>Secure Payments</span>
          </div>
          <div className="trust-item">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="var(--brand)" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
            <span>10,000+ Products</span>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="features-section">
        <div className="section-header" style={{ marginBottom: '1.5rem' }}>
          <h2>Why XBrain Shop?</h2>
        </div>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">
              <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="var(--brand)" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
              </svg>
            </div>
            <h3>Wide Catalog</h3>
            <p>Electronics, fashion, sports gear — browse a growing catalog of quality products at competitive prices.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="var(--brand)" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3>Real-Time Tracking</h3>
            <p>Watch your order flow through inventory check → payment → confirmation via live saga choreography.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="var(--brand)" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3>Instant Checkout</h3>
            <p>Add to cart and place orders in seconds. Auto-compensation rolls back failed orders instantly.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <IconCheck />
            </div>
            <h3>Outbox Reliability</h3>
            <p>Transactional outbox pattern ensures zero lost events — even if services restart mid-order.</p>
          </div>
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
    <div>
      {/* Welcome banner */}
      <div className="welcome-banner">
        <div className="welcome-text">
          <h2>Welcome back, {auth.name || auth.email.split('@')[0]}!</h2>
          <p>Browse the latest products and place orders with saga-verified checkout.</p>
        </div>
        <Link className="btn btn-white" to="/app/products">
          Shop Now →
        </Link>
      </div>

      {/* Quick actions */}
      <div className="quick-grid">
        <Link className="quick-card" to="/app/products">
          <div className="quick-card-icon"><IconBox /></div>
          <h3>Browse Products</h3>
          <p>Explore the full catalog and add items to your cart.</p>
        </Link>

        <Link className="quick-card" to="/app/cart">
          <div className="quick-card-icon"><IconCart /></div>
          <h3>Your Cart</h3>
          <p>{cartItems.length > 0 ? `${cartItems.length} item(s) ready.` : 'Cart is empty.'}</p>
        </Link>

        <Link className="quick-card" to="/app/checkout">
          <div className="quick-card-icon">
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
          <h3>Checkout</h3>
          <p>Place your order and watch the saga execute.</p>
        </Link>

        <Link className="quick-card" to={latestOrderId ? `/app/orders/${latestOrderId}` : '/app/orders'}>
          <div className="quick-card-icon"><IconOrders /></div>
          <h3>Track Orders</h3>
          <p>{latestOrderId ? 'View latest order status.' : 'No orders yet.'}</p>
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
    if (orderId) navigate(`/app/orders/${orderId}`);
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
