export default function PriceTag({ product, className = '' }) {
  const offer = Number(product?.priceINR) || 0;
  const original = Number(product?.originalPriceINR) || 0;
  const showOriginal = original > offer;

  return (
    <p className={`flex flex-wrap items-baseline gap-2 font-extrabold ${className}`}>
      {showOriginal ? (
        <span className="text-red-600 line-through">₹{original.toFixed(0)}</span>
      ) : null}
      <span className="text-leaf">₹{offer.toFixed(0)}</span>
    </p>
  );
}
