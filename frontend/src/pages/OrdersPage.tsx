export type OrderView = {
  id: string;
  userId: string;
  total: number;
  status: string;
};

type OrdersPageProps = {
  order?: OrderView | null;
  onRefresh: () => void;
};

export function OrdersPage(props: OrdersPageProps) {
  return (
    <section className="panel">
      <div className="section-heading inline">
        <div>
          <span className="eyebrow">Order Status</span>
          <h2>Latest order</h2>
        </div>
        <button className="ghost" onClick={props.onRefresh} disabled={!props.order}>
          Poll
        </button>
      </div>
      {props.order ? (
        <div className="order-state">
          <span className={`status-pill status-${props.order.status.toLowerCase()}`}>
            {props.order.status}
          </span>
          <strong>Order {props.order.id}</strong>
          <span>Total ${props.order.total.toFixed(2)}</span>
          <span>User {props.order.userId}</span>
        </div>
      ) : (
        <p className="lede">No order has been checked out yet.</p>
      )}
    </section>
  );
}
