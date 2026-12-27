import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import ProductGrid from '../components/ProductGrid';
import Pagination from '../components/Pagination';
import PreviewModal from '../components/PreviewModal';
import CheckoutModal from '../components/CheckoutModal';
import ResourceHubCard from '../components/ResourceHubCard';
import { LEVEL_BLOCKS } from '../config/levels';

const PAGE_SIZE = 12;

const FILTER_LABELS = {
  tryme: 'Brain Exercise · Try Me',
  level1: 'Brain Exercise · Level 1',
  level2: 'Brain Exercise · Level 2',
  level3: 'Brain Exercise · Level 3',
  level1plus2: 'Brain Exercise · Level 1 + 2 offer',
  level1plus3: 'Brain Exercise · Level 1 + 3 offer',
  level2plus3: 'Brain Exercise · Level 2 + 3 offer',
  level123: 'Brain Exercise · Level 1 + 2 + 3 offer'
};

function filterForLevel(level) {
  const block = LEVEL_BLOCKS.find((item) => item.subCategory === level);
  if (!block) return null;
  return { key: block.key, category: 'brain-exercise', subCategory: block.subCategory };
}

export default function Resources() {
  const [params, setParams] = useSearchParams();
  const [filter, setFilter] = useState(() => filterForLevel(params.get('level')));
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ products: [], pagination: { page: 1, totalPages: 1, total: 0 } });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);
  const [buying, setBuying] = useState(null);

  useEffect(() => {
    const fromUrl = filterForLevel(params.get('level'));
    setFilter(fromUrl);
    setPage(1);
    if (fromUrl) {
      window.requestAnimationFrame(() => {
        document.getElementById('resource-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, [params]);

  useEffect(() => {
    if (!filter) {
      setData({ products: [], pagination: { page: 1, totalPages: 1, total: 0 } });
      setLoading(false);
      setError('');
      return;
    }

    let cancelled = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const result = await api.listProducts({
          page: String(page),
          limit: String(PAGE_SIZE),
          category: filter.category,
          subCategory: filter.subCategory
        });
        if (!cancelled) setData(result);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [page, filter]);

  function selectFilter(block) {
    const next = filterForLevel(block.subCategory);
    setPage(1);
    setFilter(next);
    setParams({ level: block.subCategory }, { replace: true });
    window.requestAnimationFrame(() => {
      document.getElementById('resource-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  async function openPreview(product) {
    setPreview(product);
    try {
      const fresh = await api.getProduct(product._id);
      setPreview(fresh);
    } catch {
      /* list data is enough for preview if the detail call fails */
    }
  }

  function openBuy(product) {
    setPreview(null);
    setBuying(product);
  }

  async function freeDownload(product) {
    try {
      const result = await api.freeDownload(product._id);
      if (result.url) {
        window.open(result.url, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="inline-block rounded-full bg-sun px-4 py-1 text-sm font-extrabold text-sky-900">Brain gym & learning store</p>
        <h1 className="mt-3 font-display text-4xl text-sky-900 sm:text-5xl">Resources</h1>
        <p className="mx-auto mt-3 max-w-2xl font-semibold text-slate-600">
          Choose Try Me for a free sample, or pick a level to preview and buy that pack.
        </p>
      </div>

      <ResourceHubCard
        title="Brain Exercise Resources"
        description="Improve concentration, memory and thinking skills. Choose Try Me for a free sample, a single level, or an offer pack (Level 1+2, 1+3, 2+3, or 1+2+3) to download several PDFs after one payment."
        image="https://res.cloudinary.com/t1tk69nn/image/upload/v1791121722/activity.jpg"
        imageAlt="Children doing colourful brain gym and cognitive play"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LEVEL_BLOCKS.map((item) => {
            const selected = filter?.subCategory === item.subCategory;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => selectFilter(item)}
                className={`${item.color} rounded-3xl p-5 text-center text-sky-950 shadow-md transition hover:-translate-y-1 hover:shadow-lg ${
                  selected ? 'ring-4 ring-sky-800' : ''
                }`}
              >
                <p className="text-3xl">{item.icon}</p>
                <h3 className="mt-2 font-display text-xl">{item.title}</h3>
                <p className="mt-2 flex items-center justify-center gap-1 text-sm font-semibold">
                  {item.text} <span aria-hidden="true">→</span>
                </p>
              </button>
            );
          })}
        </div>
      </ResourceHubCard>

      <div id="resource-results" className="mt-10 scroll-mt-24">
        {!filter ? (
          <div className="rounded-3xl bg-white p-8 text-center shadow">
            <p className="font-display text-2xl text-sky-800">Pick a level above</p>
            <p className="mt-2 text-slate-600">Packs appear here after you choose Try Me, a level, or an offer pack.</p>
          </div>
        ) : (
          <>
            <p className="mb-4 font-bold text-sky-800">
              {loading
                ? 'Loading packs…'
                : `${FILTER_LABELS[filter.subCategory]} · ${data.pagination.total || 0} ${
                    data.pagination.total === 1 ? 'pack' : 'packs'
                  }`}
            </p>
            {error ? <p className="mb-4 rounded-2xl bg-red-100 p-4 font-bold text-red-700">{error}</p> : null}
            {!loading && !error ? (
              <>
                <ProductGrid
                  products={data.products}
                  onPreview={openPreview}
                  onBuy={openBuy}
                  onFreeDownload={freeDownload}
                />
                <Pagination
                  page={data.pagination.page}
                  totalPages={data.pagination.totalPages}
                  onPageChange={setPage}
                />
              </>
            ) : null}
          </>
        )}
      </div>

      <PreviewModal product={preview} onClose={() => setPreview(null)} onBuy={openBuy} />
      <CheckoutModal product={buying} onClose={() => setBuying(null)} />
    </div>
  );
}
