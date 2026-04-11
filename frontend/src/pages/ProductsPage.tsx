export type ProductView = {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
};

type ProductsPageProps = {
  products: ProductView[];
  onRefresh: () => void;
  onAddToCart: (product: ProductView) => void;
};

export function ProductsPage(props: ProductsPageProps) {
  return (
    <section className="panel">
      <div className="section-heading inline">
        <div>
          <span className="eyebrow">Catalog</span>
          <h2>Products</h2>
        </div>
        <button className="ghost" onClick={props.onRefresh}>
          Refresh
        </button>
      </div>
      <div className="product-grid">
        {props.products.length === 0 ? <p className="lede">No products returned yet.</p> : null}
        {props.products.map((product) => (
          <article className="product-card" key={product.id}>
            <div className="product-media" style={{ backgroundImage: `url(${product.imageUrl})` }} />
            <div className="product-copy">
              <h3>{product.name}</h3>
              <p>{product.description}</p>
              <div className="product-row">
                <strong>${product.price.toFixed(2)}</strong>
                <button onClick={() => props.onAddToCart(product)}>Add</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
