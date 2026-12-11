import React, { useState, useEffect, useMemo } from 'react';
import { Product, Category } from '../../types';
import { productsService } from '../../services/productsService';
import { ProductCard } from '../../components/customer/ProductCard';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { Search, Filter, SlidersHorizontal, X, Check } from 'lucide-react';

interface ProductsPageProps {
  onNavigate: (route: string) => void;
  initialCategory?: string;
  initialSearch?: string;
}

type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'name';

export const ProductsPage: React.FC<ProductsPageProps> = ({
  onNavigate,
  initialCategory = '',
  initialSearch = '',
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(500);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const unsub = productsService.subscribeProducts(
      (data) => {
        if (!active) return;
        setProducts(data);
        setLoading(false);
      },
      (err) => {
        console.error('Fetch products error:', err);
        if (active) setLoading(false);
      },
      true
    );

    productsService
      .getCategories(true)
      .then((cats) => {
        if (active && cats) setCategories(cats);
      })
      .catch((err) => console.error('Fetch categories error:', err));

    return () => {
      active = false;
      unsub();
    };
  }, []);

  useEffect(() => {
    if (initialCategory) setSelectedCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    if (initialSearch) setSearch(initialSearch);
  }, [initialSearch]);

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (!p.active) return false;

        if (search.trim()) {
          const q = search.toLowerCase();
          const matchName = p.name.toLowerCase().includes(q);
          const matchSku = p.sku.toLowerCase().includes(q);
          const matchDesc = p.description.toLowerCase().includes(q);
          const matchCat = (p.categoryName || '').toLowerCase().includes(q);
          if (!matchName && !matchSku && !matchDesc && !matchCat) return false;
        }

        if (selectedCategory && selectedCategory !== 'ALL') {
          if (p.categoryName !== selectedCategory && p.categoryId !== selectedCategory) {
            return false;
          }
        }

        if (onlyInStock && p.stock <= 0) {
          return false;
        }

        if (p.price > maxPrice) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [products, search, selectedCategory, sortBy, onlyInStock, maxPrice]);

  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setSortBy('newest');
    setOnlyInStock(false);
    setMaxPrice(500);
  };

  const isFiltered =
    Boolean(search) ||
    Boolean(selectedCategory) ||
    onlyInStock ||
    maxPrice < 500 ||
    sortBy !== 'newest';

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Product Catalog
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Showing {filteredProducts.length} of {products.length} catalog items
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, SKU, category..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            className="sm:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300"
            aria-label="Filter Options"
          >
            <SlidersHorizontal className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div
          className={`${
            mobileFilterOpen ? 'block' : 'hidden'
          } lg:block lg:col-span-1 space-y-6 bg-slate-900/60 p-5 rounded-2xl border border-slate-800/80 h-fit sticky top-20`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-indigo-400" /> Filters
            </span>
            {isFiltered && (
              <button
                onClick={resetFilters}
                className="text-[11px] text-indigo-400 hover:text-indigo-300 font-medium"
              >
                Reset All
              </button>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">Sort Order</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name">Alphabetical (A-Z)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">Category</label>
            <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
              <button
                onClick={() => setSelectedCategory('')}
                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-center justify-between ${
                  !selectedCategory
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <span>All Categories</span>
                {!selectedCategory && <Check className="w-3.5 h-3.5" />}
              </button>

              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-center justify-between ${
                    selectedCategory === cat.name
                      ? 'bg-indigo-600 text-white font-semibold'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <span className="truncate">{cat.name}</span>
                  {selectedCategory === cat.name && <Check className="w-3.5 h-3.5" />}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-2">
              <span>Max Price</span>
              <span className="text-indigo-400 font-mono">${maxPrice}</span>
            </div>
            <input
              type="range"
              min="20"
              max="500"
              step="10"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-indigo-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
              <span>$20</span>
              <span>$500+</span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => setOnlyInStock(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500 w-4 h-4 accent-indigo-600"
              />
              <span>In-Stock Items Only</span>
            </label>
          </div>
        </div>

        <div className="lg:col-span-3">
          {loading ? (
            <LoadingSpinner label="Loading catalog products..." />
          ) : filteredProducts.length === 0 ? (
            <EmptyState
              title="No Products Match Your Criteria"
              description="Try adjusting your category selection, search terms, or resetting active filters."
              action={{
                label: 'Reset Filters',
                onClick: resetFilters,
              }}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredProducts.map((p) => (
                <ProductCard key={p.id} product={p} onNavigate={onNavigate} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
