export type ProductView = {
  id: string;
  name: string;
  description: string;
  price: number | string;
  imageUrl: string;
};

type ProductsPageProps = {
  products: ProductView[];
  onRefresh: () => void;
  onAddToCart: (product: ProductView) => void;
};

function ProductPlaceholder({ name }: { name: string }) {
  const initials = name.slice(0, 2).toUpperCase();
  return (
    <div className="product-placeholder">
      <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
      </svg>
      <span>{initials}</span>
    </div>
  );
}

export function ProductsPage(props: ProductsPageProps) {
  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      {/* Toolbar */}
      <div className="products-toolbar">
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem' }}>
          <h1>All Products</h1>
          {props.products.length > 0 && (
            <span className="products-count-tag">
              {props.products.length} items
            </span>
          )}
        </div>
        <button
          className="btn btn-ghost btn-sm"
          onClick={props.onRefresh}
          aria-label="Refresh product list"
        >
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
      </div>

      {/* Grid */}
      <div className="product-grid">
        {props.products.length === 0 ? (
          <div className="products-empty">
            <svg width="64" height="64" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
            </svg>
            <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>No products found</p>
            <p style={{ fontSize: '0.85rem' }}>Click Refresh to load the catalog.</p>
          </div>
        ) : (
          props.products.map((product) => (
            <article className="product-card" key={product.id}>
              <div className="product-image">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} loading="lazy" />
                ) : (
                  <ProductPlaceholder name={product.name} />
                )}
              </div>
              <div className="product-body">
                <div className="product-name">{product.name}</div>
                {product.description && (
                  <div className="product-desc">{product.description}</div>
                )}
                <div className="product-price">
                  ${Number(product.price).toFixed(2)}
                </div>
              </div>
              <div className="product-footer">
                <button
                  className="product-add-btn"
                  onClick={() => props.onAddToCart(product)}
                  aria-label={`Add ${product.name} to cart`}
                >
                  + Add to Cart
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
