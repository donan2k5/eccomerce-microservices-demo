import { Link } from 'react-router-dom';
import type { CartItemView } from './CartPage';

type CheckoutPageProps = {
  cartItems: CartItemView[];
  onCheckout: () => void;
  isBusy: boolean;
};

export function CheckoutPage(props: CheckoutPageProps) {
  const total = props.cartItems.reduce((s, i) => s + Number(i.price) * i.quantity, 0);
  const canCheckout = props.cartItems.length > 0;

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
        <h1 style={{ fontFamily: 'Rubik, sans-serif', fontSize: '1.375rem', fontWeight: 700 }}>Checkout</h1>
        <Link className="btn btn-ghost btn-sm" to="/app/cart">← Back to Cart</Link>
      </div>

      <div className="checkout-layout">
        {/* Left: items review */}
        <div className="checkout-items-card">
          <div className="checkout-card-header">
            <div className="step-number">1</div>
            <h2>Review Your Items</h2>
          </div>

          {props.cartItems.length === 0 ? (
            <div className="checkout-empty">
              <p style={{ marginBottom: '0.875rem' }}>Your cart is empty.</p>
              <Link className="btn btn-outline btn-sm" to="/app/products">Browse Products</Link>
            </div>
          ) : (
            <div>
              {props.cartItems.map((item) => (
                <div className="checkout-item" key={item.productId}>
                  <div className="checkout-item-thumb">
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
                    </svg>
                  </div>
                  <div className="checkout-item-name">{item.name}</div>
                  <div className="checkout-item-qty">× {item.quantity}</div>
                  <div className="checkout-item-price">
                    ${(Number(item.price) * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: summary + place order */}
        <div>
          <div className="order-summary-card">
            <div className="checkout-card-header">
              <div className="step-number">2</div>
              <h2>Order Summary</h2>
            </div>
            <div className="order-summary-lines">
              <div className="summary-line">
                <span>Items ({props.cartItems.reduce((s, i) => s + i.quantity, 0)})</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <div className="summary-line">
                <span>Shipping</span>
                <span className="summary-free">FREE</span>
              </div>
              <div className="summary-line">
                <span>Payment</span>
                <span style={{ color: 'var(--info)', fontWeight: 600, fontSize: '0.8rem' }}>Auto (Saga)</span>
              </div>
              <div className="summary-line total">
                <span>Order Total</span>
                <span className="summary-amount">${total.toFixed(2)}</span>
              </div>
            </div>

            <div className="order-summary-footer">
              <button
                className={`btn btn-primary btn-full btn-lg${props.isBusy ? ' btn-loading' : ''}`}
                onClick={props.onCheckout}
                disabled={props.isBusy || !canCheckout}
              >
                {props.isBusy ? '' : <>Place Order (${total.toFixed(2)})</>}
              </button>

              {/* Trust note */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', justifyContent: 'center', marginTop: '0.5rem' }}>
                <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="var(--success)" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>Secured by Saga Choreography</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
