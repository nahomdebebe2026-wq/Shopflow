import React from 'react';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { DEFAULT_PRODUCT_IMAGE, formatCurrency } from '../../config/constants';
import { ShoppingCart, Check, AlertTriangle, Eye } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onNavigate: (route: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onNavigate }) => {
  const { addToCart, isInCart } = useCart();
  const inCart = isInCart(product.id);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = !isOutOfStock && product.stock <= (product.lowStockThreshold || 5);
  const displayImage = product.images?.[0] || DEFAULT_PRODUCT_IMAGE;

  return (
    <div className="group relative bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition-all duration-300 flex flex-col hover:shadow-xl hover:shadow-indigo-950/20">
      <div
        onClick={() => onNavigate(`/product/${product.id}`)}
        className="relative w-full aspect-square bg-slate-950 overflow-hidden cursor-pointer"
      >
        <img
          src={displayImage}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src = DEFAULT_PRODUCT_IMAGE;
          }}
        />

        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {isOutOfStock ? (
            <span className="px-2 py-0.5 rounded-md bg-rose-500/90 text-white text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm">
              Out of Stock
            </span>
          ) : isLowStock ? (
            <span className="px-2 py-0.5 rounded-md bg-amber-500/90 text-white text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              Low Stock ({product.stock})
            </span>
          ) : (
            product.featured && (
              <span className="px-2 py-0.5 rounded-md bg-indigo-600/90 text-white text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm">
                Featured
              </span>
            )
          )}
        </div>

        <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 text-white text-xs font-semibold backdrop-blur-md shadow-lg">
            <Eye className="w-3.5 h-3.5" /> Quick View
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
            <span className="font-medium text-indigo-400 truncate max-w-[65%]">
              {product.categoryName || 'General'}
            </span>
            <span className="font-mono text-slate-500">{product.sku}</span>
          </div>

          <h3
            onClick={() => onNavigate(`/product/${product.id}`)}
            className="text-sm sm:text-base font-semibold text-white hover:text-indigo-400 transition-colors line-clamp-1 cursor-pointer"
            title={product.name}
          >
            {product.name}
          </h3>

          <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
          <div>
            <span className="text-xs text-slate-400 block -mb-0.5">Price</span>
            <span className="text-base sm:text-lg font-bold text-white">
              {formatCurrency(product.price)}
            </span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              addToCart(product, 1);
            }}
            disabled={isOutOfStock}
            className={`p-2.5 rounded-xl flex items-center justify-center transition-all ${
              isOutOfStock
                ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                : inCart
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white'
            }`}
            aria-label={`Add ${product.name} to cart`}
            title={isOutOfStock ? 'Item is out of stock' : inCart ? 'In Cart' : 'Add to Cart'}
          >
            {inCart ? <Check className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
