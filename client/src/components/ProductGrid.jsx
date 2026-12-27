import ProductCard from './ProductCard';

export default function ProductGrid({ products, onPreview, onBuy, onFreeDownload }) {
  if (!products.length) {
    return (
      <div className="rounded-3xl bg-white p-10 text-center shadow">
        <p className="font-display text-2xl text-sky-700">No packs found</p>
        <p className="mt-2 text-slate-600">Try another category or search term.</p>
      </div>
    );
  }

  if (products.length === 1) {
    return (
      <div className="mx-auto max-w-md">
        <ProductCard product={products[0]} onPreview={onPreview} onBuy={onBuy} onFreeDownload={onFreeDownload} />
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} onPreview={onPreview} onBuy={onBuy} onFreeDownload={onFreeDownload} />
      ))}
    </div>
  );
}
