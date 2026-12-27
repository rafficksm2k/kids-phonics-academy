import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import ProductGrid from '../components/ProductGrid';
import PreviewModal from '../components/PreviewModal';
import CheckoutModal from '../components/CheckoutModal';
import ResourceHubCard from '../components/ResourceHubCard';

const PAGE_SIZE = 1;

const HUBS = [
  {
    id: 'brain-exercise',
    title: 'Brain Exercise Resources',
    description: 'Improve concentration, memory and thinking skills. Choose Try Me for a free sample, or a level to buy a pack.',
    image: 'https://res.cloudinary.com/t1tk69nn/image/upload/v1791121722/activity.jpg',
    imageAlt: 'Children doing colourful brain gym and cognitive play',
    buttons: [
      { key: 'brain-exercise:tryme', label: 'Try Me', category: 'brain-exercise', subCategory: 'tryme', idleClass: 'bg-mango/40', activeClass: 'bg-mango' },
      { key: 'brain-exercise:level1', label: 'Level 1', category: 'brain-exercise', subCategory: 'level1', idleClass: 'bg-leaf/40', activeClass: 'bg-leaf' },
      { key: 'brain-exercise:level2', label: 'Level 2', category: 'brain-exercise', subCategory: 'level2', idleClass: 'bg-sun', activeClass: 'bg-mango' },
      { key: 'brain-exercise:level3', label: 'Level 3', category: 'brain-exercise', subCategory: 'level3', idleClass: 'bg-sky/40', activeClass: 'bg-sky' }
    ]
  }
];

const FILTER_LABELS = {
  'brain-exercise:tryme': 'Brain Exercise · Try Me',
  'brain-exercise:level1': 'Brain Exercise · Level 1',
  'brain-exercise:level2': 'Brain Exercise · Level 2',
  'brain-exercise:level3': 'Brain Exercise · Level 3'
};

function buttonForLevel(level) {
  const buttons = HUBS[0].buttons;
  return buttons.find((button) => button.subCategory === level) || null;
}

export default function Resources() {
  const [params, setParams] = useSearchParams();
  const [filter, setFilter] = useState(() => buttonForLevel(params.get('level')));
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ products: [], pagination: { page: 1, totalPages: 1, total: 0 } });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);
  const [buying, setBuying] = useState(null);

  useEffect(() => {
    const fromUrl = buttonForLevel(params.get('level'));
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

  function selectFilter(button) {
    setPage(1);
    setFilter(button);
    setParams({ level: button.subCategory }, { replace: true });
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

      <div className="grid gap-6">
        {HUBS.map((hub) => (
          <ResourceHubCard
            key={hub.id}
            {...hub}
            activeKey={filter?.key}
            onSelect={selectFilter}
          />
        ))}
      </div>

      <div id="resource-results" className="mt-10 scroll-mt-24">
        {!filter ? (
          <div className="rounded-3xl bg-white p-8 text-center shadow">
            <p className="font-display text-2xl text-sky-800">Pick a level above</p>
            <p className="mt-2 text-slate-600">One pack appears here after you choose Try Me, Level 1, Level 2, or Level 3.</p>
          </div>
        ) : (
          <>
            <p className="mb-4 font-bold text-sky-800">
              {loading ? 'Loading pack…' : FILTER_LABELS[filter.key]}
            </p>
            {error ? <p className="mb-4 rounded-2xl bg-red-100 p-4 font-bold text-red-700">{error}</p> : null}
            {!loading && !error ? (
              <ProductGrid
                products={data.products.slice(0, 1)}
                onPreview={openPreview}
                onBuy={openBuy}
                onFreeDownload={freeDownload}
              />
            ) : null}
          </>
        )}
      </div>

      <PreviewModal product={preview} onClose={() => setPreview(null)} onBuy={openBuy} />
      <CheckoutModal product={buying} onClose={() => setBuying(null)} />
    </div>
  );
}
