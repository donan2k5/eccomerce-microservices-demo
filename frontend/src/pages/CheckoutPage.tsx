type CheckoutPageProps = {
  onCheckout: () => void;
  isBusy: boolean;
  canCheckout?: boolean;
};

export function CheckoutPage(props: CheckoutPageProps) {
  return (
    <section className="panel checkout-panel">
      <div>
        <span className="eyebrow">Saga Start</span>
        <h2>Checkout</h2>
        <p className="lede">
          This action creates the order, emits `ORDER_CREATED`, and lets downstream services handle
          inventory reservation and payment processing.
        </p>
      </div>
      <button onClick={props.onCheckout} disabled={props.isBusy || props.canCheckout === false}>
        {props.isBusy ? 'Processing...' : 'Checkout Cart'}
      </button>
    </section>
  );
}
