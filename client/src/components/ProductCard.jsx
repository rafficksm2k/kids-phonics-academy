import { BUNDLE_LEVELS } from '../config/levels';
import PriceTag from './PriceTag';

const SUBCATEGORY_LABELS = {
  basic: 'Basic',
  advanced: 'Advanced',
  tryme: 'Try Me',
  level1: 'Level 1',
  level2: 'Level 2',
  level3: 'Level 3',
  level1plus2: 'Level 1 + 2',
  level1plus3: 'Level 1 + 3',
  level2plus3: 'Level 2 + 3',
  level123: 'Level 1 + 2 + 3',
  age4to6: 'Level 1',
  age6to8: 'Level 2',
  age8plus: 'Level 3'
};

export default function ProductCard({ product, onPreview, onBuy, onFreeDownload }) {
  const isFree = product.subCategory === 'tryme';
  const bundleLevels = BUNDLE_LEVELS[product.subCategory];
  const isBundle = Boolean(bundleLevels);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-3xl border-4 border-white bg-white shadow-lg shadow-sky-100 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-44 overflow-hidden bg-sun">
        <img src={product.thumbnailUrl} alt={product.title} className="h-full w-full object-cover" />
        <span className="absolute left-3 top-3 rounded-full bg-leaf px-3 py-1 text-xs font-extrabold text-white">
          {SUBCATEGORY_LABELS[product.subCategory] || product.subCategory}
        </span>
        {isBundle ? (
          <span className="absolute right-3 top-3 rounded-full bg-mango px-3 py-1 text-xs font-extrabold text-white">
            Offer
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-mango">{product.productCode}</p>
        <h3 className="font-display text-xl text-sky-800">{product.title}</h3>
        <p className="line-clamp-3 flex-1 text-sm text-slate-600">{product.description}</p>
        {isFree ? (
          <div className="rounded-2xl bg-leaf/15 px-3 py-2 text-sm font-extrabold text-leaf">Free download</div>
        ) : isBundle ? (
          <div className="rounded-2xl bg-mango/15 px-3 py-2 text-sm">
            <PriceTag product={product} className="text-sm" />
            <p className="mt-1 text-xs font-semibold text-slate-600">
              Pay once, then download {bundleLevels.length} PDFs in one click.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl bg-amber-50 px-3 py-2 text-sm">
            <PriceTag product={product} className="text-sm" />
          </div>
        )}
        {isFree ? (
          <button
            type="button"
            onClick={() => onFreeDownload?.(product)}
            className="rounded-2xl bg-leaf px-3 py-2 font-bold text-white transition hover:brightness-110"
          >
            Download
          </button>
        ) : (
          <div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onPreview(product)}
                className="rounded-2xl bg-sky px-3 py-2 font-bold text-white transition hover:brightness-110"
              >
                Preview
              </button>
              <button
                type="button"
                onClick={() => onBuy(product)}
                className="rounded-2xl bg-mango px-3 py-2 font-bold text-white transition hover:brightness-110"
              >
                Buy Now
              </button>
            </div>
            <p className="mt-2 text-center text-xs font-semibold text-slate-500">
              These PDFs are available only in India for now. We will launch in other countries soon.
            </p>
          </div>
        )}
      </div>
    </article>
  );
}
