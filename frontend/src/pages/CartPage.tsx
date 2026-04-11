import { Link } from 'react-router-dom';

export type CartItemView = {
  productId: string;
  quantity: number;
  price: number;
  name: string;
};

function CartIcon() {
  return (
    <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9m5-9v9m4-9v9m4-9l2 9" />
    </svg>
  );
}

type CartPageProps = {
  items: CartItemView[];
  onRefresh: () => void;
  onRemove: (productId: string) => void;
  onClear: () => void;
};

export function CartPage(props: CartPageProps) {
  const total = props.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = props.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="page-stack">
      <div className="section-header">
        <h2>Shopping Cart</h2>
        <span className="products-count">{itemCount} item(s)</span>
        <div className="section-header-rule" />
      </div>

      <div className="cart-layout">
        {/* Items list */}
        <div className="card" style={{ overflow: 'hidden' }}>
          <div className="cart-header">
            <h2 style={{ fontSize: '0.95rem' }}>Items in Cart</h2>
            <div className="cart-header-actions">
              <button className="btn btn-ghost btn-sm" onClick={props.onRefresh} aria-label="Reload cart">
                <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Reload
              </button>
              {props.items.length > 0 && (
                <button className="btn btn-danger btn-sm" onClick={props.onClear} aria-label="Clear all items">
                  Clear All
                </button>
              )}
            </div>
          </div>

          <div className="cart-items">
            {props.items.length === 0 ? (
              <div className="cart-empty">
                <CartIcon />
                <p>Your cart is empty</p>
                <Link className="btn btn-outline btn-sm" to="/app/products" style={{ marginTop: '1rem', display: 'inline-flex' }}>
                  Continue Shopping
                </Link>
              </div>
            ) : (
              props.items.map((item) => (
                <div className="cart-item" key={item.productId}>
                  <div className="cart-item-img">
                    <CartIcon />
                  </div>
                  <div className="cart-item-info">
                    <div className="cart-item-name">{item.name}</div>
                    <div className="cart-item-unit">Unit price: ${item.price.toFixed(2)}</div>
                  </div>
                  <div className="cart-item-qty">Qty: {item.quantity}</div>
                  <div className="cart-item-subtotal">
                    ${(item.price * item.quantity).toFixed(2)}
                  </div>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => props.onRemove(item.productId)}
                    aria-label={`Remove ${item.name} from cart`}
                  >
                    Remove
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Order summary */}
        <div className="order-summary">
          <div className="order-summary-header">Order Summary</div>
          <div className="order-summary-body">
            <div className="summary-line">
              <span>Subtotal ({itemCount} items)</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <div className="summary-line">
              <span>Shipping</span>
              <span style={{ color: 'var(--success)', fontWeight: 600 }}>FREE</span>
            </div>
            <div className="summary-line total">
              <span>Total</span>
              <span className="amount">${total.toFixed(2)}</span>
            </div>
          </div>
          <div className="order-summary-footer">
            <Link
              className={`btn btn-primary btn-full btn-lg${props.items.length === 0 ? ' disabled' : ''}`}
              to="/app/checkout"
              aria-disabled={props.items.length === 0}
              style={props.items.length === 0 ? { pointerEvents: 'none', opacity: 0.55 } : {}}
            >
              Proceed to Checkout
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
