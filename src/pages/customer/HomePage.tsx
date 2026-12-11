import React, { useState, useEffect } from 'react';
import { Product, Category } from '../../types';
import { productsService } from '../../services/productsService';
import { seedService } from '../../services/seedService';
import { ProductCard } from '../../components/customer/ProductCard';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getReadableErrorMessage } from '../../config/errorHandler';
import {
  ArrowRight,
  ShieldCheck,
  Zap,
  Truck,
  RotateCcw,
  Sparkles,
  Layers,
  Database,
} from 'lucide-react';

interface HomePageProps {
  onNavigate: (route: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const { isAdmin } = useAuth();
  const { success, error } = useToast();

  useEffect(() => {
    let active = true;
    const unsub = productsService.subscribeProducts(
      (data) => {
        if (!active) return;
        setProducts(data);
        setLoading(false);
      },
      (err) => {
        console.error('Products subscription error:', err);
        if (active) setLoading(false);
      },
      true
    );

    productsService
      .getCategories(true)
      .then((cats) => {
        if (active && cats) setCategories(cats);
      })
      .catch((err) => console.error('Categories load error:', err));

    return () => {
      active = false;
      unsub();
    };
  }, []);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await seedService.seedCatalogData();
      success(
        'Catalog Seeded',
        `Successfully loaded ${res.productsCount} products and ${res.categoriesCount} categories.`
      );
      const cats = await productsService.getCategories(true);
      if (cats) setCategories(cats);
    } catch (err: unknown) {
      error('Seeding Failed', getReadableErrorMessage(err));
    } finally {
      setSeeding(false);
    }
  };

  const featuredProducts = products
    .filter((p) => p.featured)
    .concat(products.filter((p) => !p.featured && p.stock > 0))
    .slice(0, 4);

  const newArrivals = [...products]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  return (
    <div className="space-y-16 pb-16">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950/60 to-slate-950 border border-slate-800/80 p-6 sm:p-12 lg:p-16">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            Next-Gen Commerce Engine
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.1]">
            Curated workspace gear, <span className="text-indigo-400">precision inventory</span>.
          </h1>

          <p className="mt-4 sm:mt-6 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            ShopFlow combines high-performance e-commerce with real-time Firestore synchronization, strict role-based access control, and automated inventory audit trails.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              onClick={() => onNavigate('/products')}
              className="px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-xl shadow-indigo-600/30 flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              Browse Products
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onNavigate('/admin')}
              className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-sm flex items-center gap-2 transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              Admin Inventory Console
            </button>

            {isAdmin && products.length === 0 && !loading && (
              <button
                onClick={handleSeed}
                disabled={seeding}
                className="px-5 py-3.5 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 font-semibold text-sm flex items-center gap-2 hover:bg-emerald-600/30 transition-colors"
              >
                <Database className="w-4 h-4" />
                {seeding ? 'Populating...' : 'Seed Catalog Data'}
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {[
          {
            icon: Zap,
            title: 'Real-Time Stock Checks',
            desc: 'Firestore transactional locks prevent overselling and duplicate submissions.',
          },
          {
            icon: ShieldCheck,
            title: 'Zero-Trust RBAC',
            desc: 'Strict server-controlled roles separate customer checkout from admin audit.',
          },
          {
            icon: Truck,
            title: 'Live Order Timeline',
            desc: 'Multi-stage tracking from Pending, Processing, to Carrier In-Transit.',
          },
          {
            icon: RotateCcw,
            title: 'Audit Trail Logs',
            desc: 'Every single quantity increment or decrement logs reason and operator.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80 hover:border-slate-700 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-3">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-white">{item.title}</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </section>

      {categories.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Shop by Category
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Engineered for focus, comfort, and productivity.
              </p>
            </div>
            <button
              onClick={() => onNavigate('/products')}
              className="text-xs sm:text-sm text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {categories.map((cat) => (
              <div
                key={cat.id}
                onClick={() => onNavigate(`/products?category=${encodeURIComponent(cat.name)}`)}
                className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-slate-900 border border-slate-800 cursor-pointer hover:border-indigo-500/50 transition-all shadow-md"
              >
                {cat.image ? (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-60 group-hover:opacity-80"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full bg-slate-800" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent p-4 flex flex-col justify-end">
                  <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-indigo-300 transition-colors">
                    {cat.name}
                  </h3>
                  {cat.description && (
                    <p className="text-[11px] text-slate-300 line-clamp-1 mt-0.5 opacity-80">
                      {cat.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Featured Products
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Handpicked hardware tested for longevity and precision.
            </p>
          </div>
          <button
            onClick={() => onNavigate('/products')}
            className="text-xs sm:text-sm text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
          >
            Explore catalog <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loading ? (
          <LoadingSpinner label="Fetching active products..." />
        ) : products.length === 0 ? (
          <div className="p-12 text-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/30">
            <Layers className="w-10 h-10 text-slate-500 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-white">No Products Available Yet</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              {isAdmin
                ? 'Populate the store catalog with starter products and categories from here or Admin Settings.'
                : 'Catalog items will appear here once published by the store administrator.'}
            </p>
            {isAdmin && (
              <button
                onClick={handleSeed}
                disabled={seeding}
                className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl"
              >
                {seeding ? 'Seeding...' : 'Seed Catalog Data'}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} onNavigate={onNavigate} />
            ))}
          </div>
        )}
      </section>

      <section className="relative rounded-3xl bg-slate-900 border border-slate-800 p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden">
        <div className="space-y-2 max-w-xl z-10">
          <span className="text-xs uppercase font-bold text-amber-400 tracking-wider">
            Enterprise Grade Architecture
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Small business operations, cloud scale reliability.
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Manage product pricing, SKU allocations, low-stock threshold triggers, and real-time order fulfillment from a single dashboard.
          </p>
        </div>
        <button
          onClick={() => onNavigate('/admin')}
          className="z-10 shrink-0 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-xl shadow-amber-500/20 transition-all hover:scale-[1.02]"
        >
          Launch Admin Dashboard
        </button>
        <div className="absolute right-0 bottom-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
      </section>

      {newArrivals.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                New Arrivals
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Recently added to our production inventory.
              </p>
            </div>
            <button
              onClick={() => onNavigate('/products')}
              className="text-xs sm:text-sm text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
            >
              See all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {newArrivals.map((p) => (
              <ProductCard key={p.id} product={p} onNavigate={onNavigate} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
