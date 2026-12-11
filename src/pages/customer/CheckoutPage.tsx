import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { ordersService } from '../../services/ordersService';
import { getReadableErrorMessage } from '../../config/errorHandler';
import {
  calculateOrderTotals,
  DEFAULT_PRODUCT_IMAGE,
  formatCurrency,
} from '../../config/constants';
import { AuthModal } from '../../components/auth/AuthModal';
import {
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowRight,
  PackageCheck,
  ArrowLeft,
} from 'lucide-react';

interface CheckoutPageProps {
  onNavigate: (route: string) => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ onNavigate }) => {
  const { currentUser, profile } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const { success, error: toastError, warning } = useToast();

  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [customerName, setCustomerName] = useState(profile?.name || '');
  const [customerEmail, setCustomerEmail] = useState(profile?.email || currentUser?.email || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [address, setAddress] = useState(profile?.address || '');
  const [city, setCity] = useState(profile?.city || '');
  const [notes, setNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<{
    id: string;
    total: number;
  } | null>(null);

  useEffect(() => {
    if (profile) {
      if (!customerName && profile.name) setCustomerName(profile.name);
      if (!customerEmail && profile.email) setCustomerEmail(profile.email);
      if (!phone && profile.phone) setPhone(profile.phone);
      if (!address && profile.address) setAddress(profile.address);
      if (!city && profile.city) setCity(profile.city);
    }
  }, [profile]);

  const { deliveryFee, tax, total: orderTotal } = calculateOrderTotals(subtotal);

  if (completedOrder) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/10 animate-in zoom-in-95">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <span className="text-xs uppercase font-bold text-emerald-400 tracking-wider">
            Order Successfully Placed
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Thank you for your order!
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
            Order Reference:{' '}
            <span className="font-mono text-indigo-400 font-bold">#{completedOrder.id}</span>. We
            have reserved your inventory and notified our fulfillment center.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-left space-y-4 max-w-md mx-auto">
          <div className="flex justify-between text-xs text-slate-300 pb-3 border-b border-slate-800">
            <span className="text-slate-400">Recipient</span>
            <span className="font-semibold text-white">{customerName}</span>
          </div>
          <div className="flex justify-between text-xs text-slate-300 pb-3 border-b border-slate-800">
            <span className="text-slate-400">Confirmation Sent To</span>
            <span className="font-semibold text-white">{customerEmail}</span>
          </div>
          <div className="flex justify-between text-xs text-slate-300 pb-3 border-b border-slate-800">
            <span className="text-slate-400">Delivery Address</span>
            <span className="font-semibold text-white text-right max-w-[200px] truncate">
              {address}, {city}
            </span>
          </div>
          <div className="flex justify-between text-sm font-bold text-white pt-1">
            <span>Total Paid</span>
            <span className="font-mono text-emerald-400">
              {formatCurrency(completedOrder.total)}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-4">
          <button
            onClick={() => onNavigate(`/orders/${completedOrder.id}`)}
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2"
          >
            <PackageCheck className="w-4 h-4" />
            Track Live Timeline
          </button>
          <button
            onClick={() => onNavigate('/products')}
            className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold text-white">Your Cart is Empty</h2>
        <p className="text-sm text-slate-400 mt-2">
          Add items to your cart before proceeding to checkout.
        </p>
        <button
          onClick={() => onNavigate('/products')}
          className="mt-6 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold"
        >
          Browse Catalog
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentUser) {
      warning('Sign In Required', 'Please authenticate your account to finalize this order.');
      setAuthModalOpen(true);
      return;
    }

    if (
      !customerName.trim() ||
      !customerEmail.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !city.trim()
    ) {
      toastError('Missing Fields', 'Please complete all required shipping details.');
      return;
    }

    setIsSubmitting(true);

    try {
      const confirmedTotal = orderTotal;
      const orderId = await ordersService.createOrder(
        {
          customerId: currentUser.uid,
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          notes: notes.trim(),
        },
        items
      );

      clearCart();
      setCompletedOrder({ id: orderId, total: confirmedTotal });
      success('Order Placed!', `Your transaction #${orderId.substring(0, 8)} has been confirmed.`);
    } catch (err: unknown) {
      console.error('Checkout error:', err);
      toastError('Checkout Failed', getReadableErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      <button
        onClick={() => onNavigate('/cart')}
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Return to Shopping Cart
      </button>

      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Secure Checkout
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Complete your delivery details to reserve inventory and dispatch equipment.
        </p>
      </div>

      {!currentUser && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Lock className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-semibold text-white">
                Already have a ShopFlow customer account?
              </p>
              <p className="text-[11px] text-amber-200/80">
                Sign in to prefill addresses and link orders to your tracking history.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition-colors shrink-0"
          >
            Sign In with Email
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 pb-2 border-b border-slate-800">
                1. Customer & Delivery Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Jordan Lee"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    maxLength={120}
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="jordan@example.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  maxLength={30}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 019-2834"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Street Delivery Address *
                </label>
                <input
                  type="text"
                  required
                  maxLength={300}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="742 Evergreen Terrace, Suite 400"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    City / Metro *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="San Francisco, CA"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Delivery Instructions (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={500}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Gate code, suite level, concierge..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 pb-2 border-b border-slate-800 flex items-center justify-between">
                <span>2. Payment Method</span>
                <span className="text-[10px] text-emerald-400 font-mono">Verified Checkout</span>
              </h2>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-6 bg-indigo-600 rounded flex items-center justify-center text-[10px] font-bold text-white tracking-widest">
                    CARD
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">Direct E-Commerce Payment</p>
                    <p className="text-[10px] text-slate-400">
                      Authenticated Firestore Atomic Transaction
                    </p>
                  </div>
                </div>
                <span className="text-xs text-emerald-400 font-semibold">Enabled</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 sticky top-20 shadow-xl">
              <h2 className="text-base font-bold text-white tracking-tight">
                Review Items ({items.length})
              </h2>

              <div className="space-y-3 max-h-60 overflow-y-auto pr-1 divide-y divide-slate-800/60">
                {items.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="pt-2 first:pt-0 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={product.images?.[0] || DEFAULT_PRODUCT_IMAGE}
                        alt=""
                        className="w-10 h-10 rounded-lg object-cover bg-slate-950 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-white truncate max-w-[170px]">
                          {product.name}
                        </p>
                        <p className="text-[10px] text-slate-400 font-mono">
                          {quantity} × {formatCurrency(product.price)}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-white shrink-0">
                      {formatCurrency(product.price * quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-800 space-y-2 text-xs text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-400">Subtotal</span>
                  <span className="font-mono text-white">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Standard Delivery</span>
                  <span className="font-mono text-white">
                    {deliveryFee === 0 ? (
                      <span className="text-emerald-400 font-semibold">FREE</span>
                    ) : (
                      formatCurrency(deliveryFee)
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Tax (8%)</span>
                  <span className="font-mono text-white">{formatCurrency(tax)}</span>
                </div>

                <div className="pt-3 border-t border-slate-800 flex justify-between items-baseline">
                  <span className="text-sm font-bold text-white">Grand Total</span>
                  <div className="text-right">
                    <span className="text-2xl font-extrabold text-white font-mono">
                      {formatCurrency(orderTotal)}
                    </span>
                    <span className="text-[10px] text-slate-400 block">USD</span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Place Order & Reserve Stock</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 text-center">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Zero-overselling guarantee backed by Cloud Firestore</span>
              </div>
            </div>
          </div>
        </div>
      </form>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialTab="login"
      />
    </div>
  );
};
