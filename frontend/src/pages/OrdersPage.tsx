export type OrderView = {
  id: string;
  userId: string;
  total: number;
  status: string;
};

type TimelineStep = {
  key: string;
  label: string;
  icon: React.ReactNode;
};

const STEPS: TimelineStep[] = [
  {
    key: 'PENDING',
    label: 'Order\nPlaced',
    icon: (
      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    )
  },
  {
    key: 'INVENTORY_RESERVING',
    label: 'Inventory\nCheck',
    icon: (
      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
      </svg>
    )
  },
  {
    key: 'PAYMENT_PROCESSING',
    label: 'Payment\nProcessing',
    icon: (
      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    )
  },
  {
    key: 'CONFIRMED',
    label: 'Confirmed',
    icon: (
      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
      </svg>
    )
  }
];

const STATUS_ORDER: Record<string, number> = {
  PENDING: 0,
  INVENTORY_RESERVING: 1,
  PAYMENT_PROCESSING: 2,
  CONFIRMED: 3,
  CANCELLED: 3
};

function getStepState(stepKey: string, status: string): 'done' | 'active' | 'idle' | 'cancelled' {
  const stepIdx = STATUS_ORDER[stepKey] ?? 0;
  const currentIdx = STATUS_ORDER[status] ?? 0;
  const isCancelled = status === 'CANCELLED';

  if (isCancelled) {
    if (stepKey === 'CONFIRMED') return 'cancelled';
    if (stepIdx < currentIdx) return 'done';
    if (stepIdx === currentIdx) return 'cancelled';
    return 'idle';
  }

  if (stepIdx < currentIdx) return 'done';
  if (stepIdx === currentIdx) return 'active';
  return 'idle';
}

type OrdersPageProps = {
  order?: OrderView | null;
  onRefresh: () => void;
};

export function OrdersPage(props: OrdersPageProps) {
  const { order } = props;

  return (
    <div className="page-stack">
      <div className="section-header">
        <h2>Order Status</h2>
        <div className="section-header-rule" />
        <button
          className="btn btn-ghost btn-sm"
          onClick={props.onRefresh}
          disabled={!order}
          aria-label="Refresh order status"
        >
          <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Poll
        </button>
      </div>

      {order ? (
        <div className="order-card">
          <div className="order-card-header">
            <div className="order-id">
              Order <strong>#{order.id.slice(0, 8).toUpperCase()}…</strong>
            </div>
            <span className={`status-pill status-${order.status.toLowerCase()}`}>
              {order.status.replace(/_/g, ' ')}
            </span>
          </div>

          {/* Timeline */}
          <div className="order-timeline">
            {STEPS.map((step) => {
              const state = getStepState(step.key, order.status);
              return (
                <div key={step.key} className={`timeline-step ${state}`}>
                  <div className="timeline-dot">{step.icon}</div>
                  <div className="timeline-label">{step.label}</div>
                </div>
              );
            })}
          </div>

          {/* Meta */}
          <div className="order-meta">
            <div className="order-meta-item">
              <span className="order-meta-label">Order ID</span>
              <span className="order-meta-value" style={{ fontFamily: 'monospace', fontSize: '0.82rem' }}>
                {order.id}
              </span>
            </div>
            <div className="order-meta-item">
              <span className="order-meta-label">Total</span>
              <span className="order-meta-value amount">${order.total.toFixed(2)}</span>
            </div>
            <div className="order-meta-item">
              <span className="order-meta-label">Customer</span>
              <span className="order-meta-value">{order.userId}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="order-card">
          <div className="order-empty">
            <svg width="52" height="52" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1} style={{ margin: '0 auto 0.75rem', display: 'block', opacity: 0.25 }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>No order yet</p>
            <p style={{ fontSize: '0.85rem', color: 'var(--ink-3)' }}>Complete a checkout to see your order status here.</p>
          </div>
        </div>
      )}
    </div>
  );
}
