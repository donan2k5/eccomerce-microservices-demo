export type OrderView = {
  id: string;
  userId: string;
  total: number | string;
  status: string;
};

type OrdersPageProps = {
  order: OrderView | null;
  onRefresh: () => void;
};

type StepState = 'done' | 'active' | 'idle' | 'cancelled';

function getStepState(status: string, stepKey: string): StepState {
  const order: Record<string, number> = {
    PENDING: 0,
    INVENTORY_RESERVING: 1,
    PAYMENT_PROCESSING: 2,
    CONFIRMED: 3,
    CANCELLED: 3,
  };
  const stepIndex: Record<string, number> = {
    PENDING: 0,
    INVENTORY_RESERVING: 1,
    PAYMENT_PROCESSING: 2,
    COMPLETED: 3,
  };

  const cur = order[status.toUpperCase()] ?? 0;
  const idx = stepIndex[stepKey] ?? 0;

  if (status.toUpperCase() === 'CANCELLED') {
    if (idx < cur) return 'done';
    if (idx === cur) return 'cancelled';
    return 'idle';
  }
  if (idx < cur) return 'done';
  if (idx === cur) return 'active';
  return 'idle';
}

function DoneIcon() {
  return (
    <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="10" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
    </svg>
  );
}

const STEPS = [
  {
    key: 'PENDING',
    label: 'Order Placed',
    desc: 'Order created and submitted to the saga.',
  },
  {
    key: 'INVENTORY_RESERVING',
    label: 'Inventory Check',
    desc: 'inventory-service reserving stock via SQS.',
  },
  {
    key: 'PAYMENT_PROCESSING',
    label: 'Payment Processing',
    desc: 'payment-service processing payment (mock).',
  },
  {
    key: 'COMPLETED',
    label: 'Order Confirmed',
    desc: 'All saga steps completed successfully.',
  },
];

function stepIcon(state: StepState) {
  if (state === 'done') return <DoneIcon />;
  if (state === 'cancelled') return <XIcon />;
  if (state === 'active') return <ClockIcon />;
  return null;
}

export function OrdersPage(props: OrdersPageProps) {
  const { order, onRefresh } = props;

  const statusNorm = order?.status?.toUpperCase() ?? '';
  const isCancelled = statusNorm === 'CANCELLED';

  function chipClass() {
    if (!order) return '';
    const map: Record<string, string> = {
      PENDING: 'chip chip-pending',
      INVENTORY_RESERVING: 'chip chip-processing',
      PAYMENT_PROCESSING: 'chip chip-processing',
      CONFIRMED: 'chip chip-confirmed',
      CANCELLED: 'chip chip-cancelled',
    };
    return map[statusNorm] ?? 'chip chip-pending';
  }

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div className="orders-header">
        <h1>Order Tracking</h1>
        <button className="btn btn-ghost btn-sm" onClick={onRefresh} aria-label="Refresh order status">
          <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
      </div>

      {!order ? (
        <div className="orders-empty">
          <svg width="64" height="64" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>No order to display</p>
          <p style={{ fontSize: '0.85rem' }}>Place an order to see its saga status here.</p>
        </div>
      ) : (
        <div className="order-card">
          {/* Header */}
          <div className="order-card-header">
            <div>
              <div className="order-id-label">Order ID</div>
              <div className="order-id-value">{order.id}</div>
            </div>
            <div className={chipClass()}>
              {order.status}
            </div>
          </div>

          {/* Saga Timeline */}
          <div className="saga-timeline">
            {STEPS.map((step) => {
              const state = getStepState(order.status, step.key);
              return (
                <div key={step.key} className={`timeline-step ${state}`}>
                  <div className="timeline-dot">
                    {stepIcon(state)}
                  </div>
                  <div className="timeline-content">
                    <div className="timeline-label">{step.label}</div>
                    <div className="timeline-desc">{step.desc}</div>
                    {state === 'cancelled' && isCancelled && (
                      <div className="timeline-desc" style={{ color: 'var(--danger)', fontWeight: 600, marginTop: '0.25rem' }}>
                        Saga compensated — order cancelled.
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Meta footer */}
          <div className="order-meta">
            <div>
              <div className="order-meta-label">User ID</div>
              <div className="order-meta-value" style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                {order.userId}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="order-meta-label">Order Total</div>
              <div className="order-meta-value price">
                ${Number(order.total).toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
