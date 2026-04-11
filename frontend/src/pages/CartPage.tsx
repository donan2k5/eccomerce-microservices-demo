export type CartItemView = {
  productId: string;
  quantity: number;
  price: number;
  name: string;
};

type CartPageProps = {
  items: CartItemView[];
  onRefresh: () => void;
  onRemove: (productId: string) => void;
  onClear: () => void;
};

export function CartPage(props: CartPageProps) {
  const total = props.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <section className="panel">
      <div className="section-heading inline">
        <div>
          <span className="eyebrow">Redis Cart</span>
          <h2>Cart</h2>
        </div>
        <div className="button-row">
          <button className="ghost" onClick={props.onRefresh}>
            Reload
          </button>
          <button className="ghost" onClick={props.onClear}>
            Clear
          </button>
        </div>
      </div>
      <div className="stack">
        {props.items.length === 0 ? <p className="lede">No items in cart yet.</p> : null}
        {props.items.map((item) => (
          <div className="line-item" key={item.productId}>
            <div>
              <strong>{item.name}</strong>
              <span>
                Qty {item.quantity} x ${item.price.toFixed(2)}
              </span>
            </div>
            <button className="danger" onClick={() => props.onRemove(item.productId)}>
              Remove
            </button>
          </div>
        ))}
      </div>
      <div className="summary-card">
        <span>Total</span>
        <strong>${total.toFixed(2)}</strong>
      </div>
    </section>
  );
}
