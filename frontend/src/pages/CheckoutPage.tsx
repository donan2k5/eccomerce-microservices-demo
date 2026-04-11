import { Link } from 'react-router-dom';
import type { CartItemView } from './CartPage';

function ItemIcon() {
  return (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
    </svg>
  );
}

type CheckoutPageProps = {
  cartItems: CartItemView[];
  onCheckout: () => void;
  isBusy: boolean;
};

export function CheckoutPage(props: CheckoutPageProps) {
  const total = props.cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const canCheckout = props.cartItems.length > 0;

  return (
    <div className="page-stack">
      <div className="section-header">
        <h2>Checkout</h2>
        <div className="section-header-rule" />
      </div>

      <div className="checkout-layout">
        {/* Left: items */}
        <div className="section-card">
          <div className="section-card-header">
            <div className="step-dot">1</div>
            <h3>Review Your Items</h3>
          </div>
          <div className="section-card-body">
            {canCheckout ? (
              <div className="checkout-items">
                {props.cartItems.map((item) => (
                  <div className="checkout-item" key={item.productId}>
                    <div className="checkout-item-img">
                      <ItemIcon />
                    </div>
                    <div className="checkout-item-name">{item.name}</div>
                    <div className="checkout-item-qty">x{item.quantity}</div>
                    <div className="checkout-item-price">
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="checkout-empty">
                <p>Your cart is empty.</p>
                <Link className="btn btn-outline btn-sm" to="/app/products" style={{ marginTop: '0.75rem', display: 'inline-flex' }}>
                  Browse Products
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Right: summary + confirm */}
        <div>
          <div className="order-summary">
            <div className="order-summary-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <div className="step-dot">2</div>
                <span>Order Summary</span>
              </div>
            </div>
            <div className="order-summary-body">
              <div className="summary-line">
                <span>Items ({props.cartItems.reduce((s, i) => s + i.quantity, 0)})</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <div className="summary-line">
                <span>Shipping</span>
                <span style={{ color: 'var(--success)', fontWeight: 600 }}>FREE</span>
              </div>
              <div className="summary-line">
                <span>Payment</span>
                <span style={{ color: 'var(--info)' }}>Auto (Saga)</span>
              </div>
              <div className="summary-line total">
                <span>Order Total</span>
                <span className="amount">${total.toFixed(2)}</span>
              </div>
            </div>
            <div className="order-summary-footer">
              <button
                className="btn btn-primary btn-full btn-lg"
                onClick={props.onCheckout}
                disabled={props.isBusy || !canCheckout}
              >
                {props.isBusy ? (
                  <>Processing order...</>
                ) : (
                  <>Place Order (${total.toFixed(2)})</>
                )}
              </button>

              <div style={{ fontSize: '0.78rem', color: 'var(--ink-3)', textAlign: 'center', marginTop: '0.5rem', lineHeight: 1.5 }}>
                By placing your order, inventory will be reserved and payment processed via distributed saga choreography.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
