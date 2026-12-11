import React, { useState, useEffect } from 'react';
import { Product } from '../../types';
import { productsService } from '../../services/productsService';
import { useCart } from '../../context/CartContext';
import { DEFAULT_PRODUCT_IMAGE, formatCurrency } from '../../config/constants';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ProductCard } from '../../components/customer/ProductCard';
import {
  ShoppingCart,
  AlertTriangle,
  ArrowLeft,
  Shield,
  Truck,
  RotateCcw,
  Minus,
  Plus,
} from 'lucide-react';

interface ProductDetailPageProps {
  productId: string;
  onNavigate: (route: string) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  productId,
  onNavigate,
}) => {
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [quantity, setQuantity] = useState(1);

  const { addToCart, getItemQuantity } = useCart();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setQuantity(1);

    productsService
      .getProductById(productId)
      .then(async (data) => {
        if (!active) return;
        if (data) {
          setProduct(data);
          setSelectedImage(data.images?.[0] || '');

          const allProds = await productsService.getProducts(true);
          if (!active) return;
          const related = allProds
            .filter((p) => p.id !== data.id && p.categoryId === data.categoryId)
            .slice(0, 3);
          setRelatedProducts(related);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load product detail:', err);
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId]);

  if (loading) {
    return <LoadingSpinner label="Loading product specifications..." />;
  }

  if (!product) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold text-white">Product Not Found</h2>
        <p className="text-sm text-slate-400 mt-2">
          The requested product may have been archived or does not exist.
        </p>
        <button
          onClick={() => onNavigate('/products')}
          className="mt-6 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  const inCartQty = getItemQuantity(product.id);
  const availableRemaining = Math.max(0, product.stock - inCartQty);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = !isOutOfStock && product.stock <= (product.lowStockThreshold || 5);

  const handleAddToCart = () => {
    if (quantity > availableRemaining) return;
    addToCart(product, quantity);
  };

  return (
    <div className="space-y-12 pb-16">
      <button
        onClick={() => onNavigate('/products')}
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Products
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-square w-full rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-2xl">
            <img
              src={selectedImage || product.images?.[0] || DEFAULT_PRODUCT_IMAGE}
              alt={product.name}
              className="w-full h-full object-cover object-center"
            />
          </div>

          {product.images && product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                    selectedImage === img
                      ? 'border-indigo-500 ring-2 ring-indigo-500/20'
                      : 'border-slate-800 hover:border-slate-700 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold text-indigo-400 tracking-wider uppercase">
                {product.categoryName || 'General'}
              </span>
              <span className="font-mono bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                SKU: {product.sku}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3 pt-1">
              <span className="text-3xl sm:text-4xl font-extrabold text-white font-mono">
                {formatCurrency(product.price)}
              </span>
              <span className="text-xs text-slate-400">USD</span>
            </div>

            <div className="py-2">
              {isOutOfStock ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold">
                  <span className="w-2 h-2 rounded-full bg-rose-400" />
                  Currently Out of Stock
                </div>
              ) : isLowStock ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Only {product.stock} units remaining in stock
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  In Stock ({product.stock} available)
                </div>
              )}
            </div>

            <div className="border-t border-slate-800/80 pt-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                Overview & Specs
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-800 space-y-4">
            {!isOutOfStock && (
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300">Quantity</span>
                <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center text-sm font-semibold text-white font-mono">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(availableRemaining, q + 1))}
                    disabled={quantity >= availableRemaining}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock || availableRemaining <= 0}
              className={`w-full py-3.5 px-6 rounded-xl font-bold text-sm flex items-center justify-center gap-2.5 transition-all shadow-xl ${
                isOutOfStock || availableRemaining <= 0
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30 hover:scale-[1.01] active:scale-[0.99]'
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              {isOutOfStock
                ? 'Out of Stock'
                : availableRemaining <= 0
                ? 'Max Stock Already in Cart'
                : `Add ${quantity} to Cart • ${formatCurrency(product.price * quantity)}`}
            </button>

            <div className="grid grid-cols-3 gap-2 pt-2 text-center text-[11px] text-slate-400">
              <div className="p-2 rounded-xl bg-slate-900/50 border border-slate-800/80">
                <Truck className="w-4 h-4 text-indigo-400 mx-auto mb-1" />
                <span>Fast Delivery</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/50 border border-slate-800/80">
                <Shield className="w-4 h-4 text-indigo-400 mx-auto mb-1" />
                <span>2-Year Warranty</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/50 border border-slate-800/80">
                <RotateCcw className="w-4 h-4 text-indigo-400 mx-auto mb-1" />
                <span>30-Day Returns</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="pt-12 border-t border-slate-800 space-y-4">
          <h2 className="text-xl font-bold text-white tracking-tight">Related in this Category</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} onNavigate={onNavigate} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
