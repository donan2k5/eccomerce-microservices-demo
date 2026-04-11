export type ProductView = {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
};

function ProductImagePlaceholder() {
  return (
    <div className="product-media-placeholder">
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
      </svg>
      <span>Product</span>
    </div>
  );
}

type ProductsPageProps = {
  products: ProductView[];
  onRefresh: () => void;
  onAddToCart: (product: ProductView) => void;
};

export function ProductsPage(props: ProductsPageProps) {
  return (
    <div className="products-page">
      <div className="products-header">
        <div>
          <h2>All Products</h2>
          <span className="products-count">{props.products.length} item(s) found</span>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={props.onRefresh} aria-label="Refresh product list">
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
      </div>

      <div className="product-grid">
        {props.products.length === 0 ? (
          <div className="products-empty">
            <svg width="48" height="48" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1} style={{ margin: '0 auto 0.75rem', display: 'block', opacity: 0.3 }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
            </svg>
            <p>No products found. Click Refresh to load.</p>
          </div>
        ) : (
          props.products.map((product) => (
            <article className="product-card" key={product.id}>
              <div className="product-media">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} loading="lazy" />
                ) : (
                  <ProductImagePlaceholder />
                )}
              </div>
              <div className="product-copy">
                <div className="product-name">{product.name}</div>
                {product.description && (
                  <div className="product-desc">{product.description}</div>
                )}
                <div className="product-price">
                  ${product.price.toFixed(2)}
                </div>
              </div>
              <button
                className="product-add-btn"
                onClick={() => props.onAddToCart(product)}
                aria-label={`Add ${product.name} to cart`}
              >
                + Add to Cart
              </button>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
