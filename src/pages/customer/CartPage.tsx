import React from 'react';
import { useCart } from '../../context/CartContext';
import {
  calculateOrderTotals,
  DEFAULT_PRODUCT_IMAGE,
  FREE_DELIVERY_THRESHOLD,
  formatCurrency,
} from '../../config/constants';
import { EmptyState } from '../../components/ui/EmptyState';
import {
  Trash2,
  Minus,
  Plus,
  ArrowRight,
  ShoppingBag,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';

interface CartPageProps {
  onNavigate: (route: string) => void;
}

export const CartPage: React.FC<CartPageProps> = ({ onNavigate }) => {
  const { items, subtotal, updateQuantity, removeFromCart, clearCart } = useCart();

  const { deliveryFee: estimatedDelivery, tax: estimatedTax, total: orderTotal } =
    calculateOrderTotals(subtotal);

  if (items.length === 0) {
    return (
      <div className="py-12">
        <EmptyState
          icon={ShoppingBag}
          title="Your Shopping Cart is Empty"
          description="Explore our high-performance workspace gear and add items to your cart."
          action={{
            label: 'Browse Catalog',
            onClick: () => onNavigate('/products'),
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Shopping Cart
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Review your selected equipment before proceeding to checkout.
          </p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs text-rose-400 hover:text-rose-300 font-medium transition-colors"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4">
          {items.map(({ product, quantity }) => {
            const isAtMaxStock = quantity >= product.stock;

            return (
              <div
                key={product.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  <img
                    src={product.images?.[0] || DEFAULT_PRODUCT_IMAGE}
                    alt={product.name}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover bg-slate-950 shrink-0 border border-slate-800"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="text-[11px] font-semibold text-indigo-400 uppercase tracking-wider block">
                      {product.categoryName || 'General'}
                    </span>
                    <h3
                      onClick={() => onNavigate(`/product/${product.id}`)}
                      className="text-sm sm:text-base font-semibold text-white hover:text-indigo-400 transition-colors cursor-pointer truncate"
                      title={product.name}
                    >
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                      <span className="font-mono text-slate-500">SKU: {product.sku}</span>
                      <span>•</span>
                      <span className="font-mono font-bold text-white">
                        {formatCurrency(product.price)}
                      </span>
                    </div>

                    {isAtMaxStock && (
                      <p className="text-[11px] text-amber-400 flex items-center gap-1 mt-1 font-medium">
                        <AlertTriangle className="w-3 h-3" /> Max stock reached ({product.stock}{' '}
                        available)
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-800">
                  <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl p-1">
                    <button
                      onClick={() => updateQuantity(product.id, quantity - 1)}
                      className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-semibold text-white font-mono">
                      {quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(product.id, quantity + 1)}
                      disabled={isAtMaxStock}
                      className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-right min-w-[70px]">
                    <span className="text-sm sm:text-base font-bold text-white font-mono">
                      {formatCurrency(product.price * quantity)}
                    </span>
                  </div>

                  <button
                    onClick={() => removeFromCart(product.id)}
                    className="p-2 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition-colors"
                    aria-label="Remove item from cart"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 sticky top-20 shadow-xl">
            <h2 className="text-base font-bold text-white tracking-tight">Order Summary</h2>

            <div className="space-y-3 text-xs sm:text-sm text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">Subtotal</span>
                <span className="font-mono font-medium text-white">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Estimated Delivery</span>
                <span className="font-mono font-medium text-white">
                  {estimatedDelivery === 0 ? (
                    <span className="text-emerald-400">FREE</span>
                  ) : (
                    formatCurrency(estimatedDelivery)
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Estimated Sales Tax (8%)</span>
                <span className="font-mono font-medium text-white">
                  {formatCurrency(estimatedTax)}
                </span>
              </div>

              {subtotal < FREE_DELIVERY_THRESHOLD && (
                <p className="text-[11px] text-indigo-400/90 pt-1">
                  Add {formatCurrency(FREE_DELIVERY_THRESHOLD - subtotal)} more for Free Express
                  Delivery!
                </p>
              )}

              <div className="pt-3 border-t border-slate-800 flex justify-between items-baseline">
                <span className="text-sm font-bold text-white">Total</span>
                <div className="text-right">
                  <span className="text-xl sm:text-2xl font-extrabold text-white font-mono">
                    {formatCurrency(orderTotal)}
                  </span>
                  <span className="text-[10px] text-slate-400 block">USD includes taxes</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => onNavigate('/checkout')}
              className="w-full py-3.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.99]"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="pt-2 flex items-center justify-center gap-2 text-[11px] text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Encrypted Firestore Transactional Guarantee</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
