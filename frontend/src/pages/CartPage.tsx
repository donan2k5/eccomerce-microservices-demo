import { Link } from 'react-router-dom';

export type CartItemView = {
  productId: string;
  quantity: number;
  price: number | string;
  name: string;
};

type CartPageProps = {
  items: CartItemView[];
  onRefresh: () => void;
  onRemove: (productId: string) => void;
  onClear: () => void;
};

function CartIcon() {
  return (
    <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9m5-9v9m4-9v9m4-9l2 9" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  );
}

export function CartPage(props: CartPageProps) {
  const total = props.items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  const itemCount = props.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="cart-page">
      <div className="cart-page-header">
        <h1>Shopping Cart {itemCount > 0 && <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--gray-500)' }}>({itemCount} items)</span>}</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-ghost btn-sm" onClick={props.onRefresh} aria-label="Reload cart">
            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Reload
          </button>
          {props.items.length > 0 && (
            <button className="btn btn-danger btn-sm" onClick={props.onClear}>
              Clear All
            </button>
          )}
        </div>
      </div>

      <div className="cart-grid">
        {/* Items column */}
        <div className="cart-items-card">
          <div className="cart-items-header">
            <h2>Items in Cart</h2>
            <span style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
              {props.items.length} product{props.items.length !== 1 ? 's' : ''}
            </span>
          </div>

          {props.items.length === 0 ? (
            <div className="cart-empty">
              <CartIcon />
              <p style={{ fontWeight: 600 }}>Your cart is empty</p>
              <p style={{ fontSize: '0.85rem' }}>Browse products and add something you like.</p>
              <Link className="btn btn-outline btn-sm" to="/app/products" style={{ marginTop: '0.5rem' }}>
                Browse Products
              </Link>
            </div>
          ) : (
            props.items.map((item) => (
              <div className="cart-item" key={item.productId}>
                <div className="cart-item-thumb">
                  <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
                  </svg>
                </div>
                <div className="cart-item-details">
                  <div className="cart-item-name">{item.name}</div>
                  <div className="cart-item-unit">${Number(item.price).toFixed(2)} each</div>
                </div>
                <div className="cart-item-right">
                  <span className="cart-item-qty">× {item.quantity}</span>
                  <span className="cart-item-subtotal">${(Number(item.price) * item.quantity).toFixed(2)}</span>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => props.onRemove(item.productId)}
                    aria-label={`Remove ${item.name}`}
                    style={{ gap: '0.3rem', padding: '0.3rem 0.6rem', minHeight: '32px' }}
                  >
                    <TrashIcon />
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary sidebar */}
        <div className="order-summary-card">
          <div className="order-summary-title">Order Summary</div>
          <div className="order-summary-lines">
            <div className="summary-line">
              <span>Subtotal ({itemCount} items)</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <div className="summary-line">
              <span>Shipping</span>
              <span className="summary-free">FREE</span>
            </div>
            <div className="summary-line total">
              <span>Total</span>
              <span className="summary-amount">${total.toFixed(2)}</span>
            </div>
          </div>
          <div className="order-summary-footer">
            <Link
              className={`btn btn-primary btn-full btn-lg${props.items.length === 0 ? ' btn-disabled' : ''}`}
              to="/app/checkout"
              aria-disabled={props.items.length === 0}
              style={props.items.length === 0 ? { pointerEvents: 'none', opacity: 0.5 } : {}}
            >
              Proceed to Checkout →
            </Link>
            <Link className="btn btn-ghost btn-full" to="/app/products">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
